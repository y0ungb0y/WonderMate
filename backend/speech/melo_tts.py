import contextlib
import json
import os
import sys
from pathlib import Path


class NullWriter:
    def write(self, data):
        return len(data)

    def flush(self):
        return None


def emit(payload):
    sys.stdout.write(json.dumps(payload, ensure_ascii=True) + "\n")
    sys.stdout.flush()


def load_model():
    sink = NullWriter()
    with contextlib.redirect_stdout(sink), contextlib.redirect_stderr(sink):
            from melo.api import TTS

            return TTS(language="ZH", device="cpu")


def synthesize(model, text: str, output_wav: str, speed: float = 1.0):
    output_path = Path(output_wav).resolve()
    output_path.parent.mkdir(parents=True, exist_ok=True)

    speaker = model.hps.data.spk2id.ZH if hasattr(model.hps.data.spk2id, "ZH") else 0

    sink = NullWriter()
    with contextlib.redirect_stdout(sink), contextlib.redirect_stderr(sink):
        model.tts_to_file(text, speaker, str(output_path), speed=speed)

    return output_path


def main():
    try:
        model = load_model()
    except Exception as exc:
        emit({"status": "error", "error": f"{type(exc).__name__}: {exc}"})
        return 1

    emit({"status": "ready"})

    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue

        try:
            request = json.loads(line)
            action = request.get("action", "synthesize")

            if action == "shutdown":
                emit({"status": "bye"})
                break

            if action != "synthesize":
                emit({"status": "error", "error": f"Unsupported action: {action}"})
                continue

            output_path = synthesize(
                model=model,
                text=request["text"],
                output_wav=request["output_wav"],
                speed=float(request.get("speed", 1.0)),
            )
            emit({"status": "ok", "output": str(output_path)})
        except Exception as exc:
            emit({"status": "error", "error": f"{type(exc).__name__}: {exc}"})

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
