import asyncio
import atexit
import json
import os
import re
import subprocess
import threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

_tts_pool = ThreadPoolExecutor(max_workers=1)


class TextToSpeech:
    def __init__(self, voice=os.getenv("PIPER_MODEL", "")):
        self.voice = voice
        self.models_dir = Path(__file__).parent.parent / "models" / "piper"
        self.models_dir.mkdir(parents=True, exist_ok=True)

        self.model_path = self.models_dir / f"{voice}.onnx"
        self.piper_path = self._find_piper()

        self.melo_python = Path(
            os.getenv("MELO_PYTHON", r"D:\miniconda\envs\agent0\python.exe")
        )
        self.melo_script = Path(__file__).parent / "melo_tts.py"
        self.use_melo_tts = self.melo_python.exists() and self.melo_script.exists()

        self._worker_process = None
        self._worker_lock = threading.Lock()

        if self.use_melo_tts:
            print("Preloading MeloTTS worker...")
            self._get_melo_worker()
            atexit.register(self.close)

        if not self.use_melo_tts and not self.model_path.exists():
            print(f"WARN:  Model {voice} not found in {self.models_dir}")

    def _find_piper(self):
        venv_scripts = Path(__file__).parent.parent / ".venv" / "Scripts" / "piper.exe"
        if venv_scripts.exists():
            return str(venv_scripts)

        for p in os.environ.get("PATH", "").split(os.pathsep):
            candidate = Path(p) / "piper.exe"
            if candidate.exists():
                return str(candidate)

        return "piper"

    def synthesize(self, text: str, output_file="output.wav", play=False):
        output_path = Path(output_file)
        text_clean = self.sanitize_text(text)

        if self.use_melo_tts:
            self._synthesize_melo(text_clean, output_path)
        else:
            self._synthesize_piper(text_clean, output_path)

        print(f"OK:  Audio generated: {output_path}")

        if play:
            self.play_audio(output_path)

        return output_path

    def _start_melo_worker(self):
        process = subprocess.Popen(
            [str(self.melo_python), str(self.melo_script)],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            cwd=str(self.melo_script.parent.parent),
            text=True,
            encoding="utf-8",
            bufsize=1,
        )

        ready_line = process.stdout.readline().strip()
        if not ready_line:
            process.kill()
            raise RuntimeError("MeloTTS worker failed to start")

        payload = json.loads(ready_line)
        if payload.get("status") != "ready":
            process.kill()
            raise RuntimeError(payload.get("error", "MeloTTS worker init failed"))

        return process

    def _get_melo_worker(self):
        with self._worker_lock:
            if self._worker_process is None or self._worker_process.poll() is not None:
                self._worker_process = self._start_melo_worker()
            return self._worker_process

    def _synthesize_melo(self, text: str, output_path: Path):
        output_path = output_path.resolve()
        request = {
            "action": "synthesize",
            "text": text,
            "output_wav": str(output_path),
            "speed": 1.0,
        }

        last_error = None
        for attempt in range(2):
            worker = self._get_melo_worker()
            try:
                worker.stdin.write(json.dumps(request, ensure_ascii=False) + "\n")
                worker.stdin.flush()

                response_line = worker.stdout.readline().strip()
                if not response_line:
                    raise RuntimeError("MeloTTS worker stopped unexpectedly")

                response = json.loads(response_line)
                if response.get("status") != "ok":
                    raise RuntimeError(response.get("error", "MeloTTS error"))
                return
            except Exception as exc:
                last_error = exc
                with self._worker_lock:
                    self._worker_process = None
                if attempt == 0:
                    continue
                raise RuntimeError(f"MeloTTS error: {last_error}") from exc

    def close(self):
        with self._worker_lock:
            worker = self._worker_process
            self._worker_process = None

        if worker is None or worker.poll() is not None:
            return

        try:
            worker.stdin.write(json.dumps({"action": "shutdown"}) + "\n")
            worker.stdin.flush()
            worker.wait(timeout=3)
        except Exception:
            worker.kill()

    def _synthesize_piper(self, text: str, output_path: Path):
        if not self.model_path.exists():
            raise FileNotFoundError(f"Model not found: {self.model_path}")

        process = subprocess.Popen(
            [
                self.piper_path,
                "--model",
                str(self.model_path),
                "--output_file",
                str(output_path),
            ],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            encoding="utf-8",
        )

        stdout, stderr = process.communicate(input=text)
        if process.returncode != 0:
            raise RuntimeError(f"Piper error: {stderr} {stdout}")

    async def synthesize_async(self, text: str, output_file="output.wav"):
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(_tts_pool, self.synthesize, text, output_file)

    def sanitize_text(self, text):
        cleaned = re.sub(r"[\U0001F300-\U0001F9FF\u2600-\u27BF\uFE00-\uFE0F]", "", text)
        return cleaned.strip()

    def play_audio(self, audio_path):
        try:
            if os.name == "nt":
                subprocess.run(["cmd", "/c", "start", "", str(audio_path)], check=False)
            elif os.name == "posix":
                subprocess.run(["aplay", str(audio_path)], check=False)
        except Exception as e:
            print(f"Playback error: {e}")

    def synthesize_stream(self, text: str):
        return self.synthesize(text)


if __name__ == "__main__":
    tts = TextToSpeech()
    tts.synthesize("你好，我现在在测试中文语音。", output_file="test_output.wav", play=True)
