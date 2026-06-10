from fastapi import FastAPI, UploadFile, File, Form, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
import uvicorn
from pathlib import Path
import os
import sys
import base64
from typing import Optional
import uuid
from dotenv import load_dotenv
import re
from datetime import datetime


def configure_stdio():
    for stream_name in ("stdout", "stderr"):
        stream = getattr(sys, stream_name, None)
        if stream is not None and hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")


configure_stdio()

sys.path.insert(0, str(Path(__file__).parent.parent))

from speech.stt import SpeechToText
from llm.llm import LLM
from speech.tts import TextToSpeech
from utils.executor import run_ai_code_async, extract_code


BASE_DIR = Path(__file__).resolve().parent.parent
ENV_FILE = BASE_DIR / ".env"

load_dotenv(dotenv_path=ENV_FILE)

TEMP_AUDIO_DIR = BASE_DIR / "temp_audio"

app = FastAPI(title="Wonder API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

stt = None
llm = None
tts = None

GREETING_RESPONSES = {
    "\u4f60\u597d",
    "\u60a8\u597d",
    "\u55e8",
    "\u54c8\u55bd",
    "hello",
    "hi",
    "hey",
}

WEEKDAY_NAMES = ["星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期日"]


def looks_mostly_english(text: str) -> bool:
    if not text:
        return False
    ascii_letters = len(re.findall(r"[A-Za-z]", text))
    cjk_chars = len(re.findall(r"[\u4e00-\u9fff]", text))
    return ascii_letters > 12 and cjk_chars == 0


def is_simple_greeting(text: str) -> bool:
    return (text or "").strip().lower() in GREETING_RESPONSES


def get_now() -> datetime:
    return datetime.now()


def try_handle_local_datetime_question(text: str) -> Optional[str]:
    normalized = (text or "").strip().lower()
    if not normalized:
        return None

    now = get_now()
    weekday = WEEKDAY_NAMES[now.weekday()]

    if re.search(r"(今天|今日).*(星期|周几|礼拜几)|(星期|周几|礼拜几).*(今天|今日)", normalized):
        return f"今天是{weekday}。"

    if re.search(r"(今天|今日).*(几号|日期|几月几日)|(几号|日期|几月几日).*(今天|今日)", normalized):
        return f"今天是{now.year}年{now.month}月{now.day}日，{weekday}。"

    if re.search(r"(现在|当前).*(几点|时间)|(几点|时间).*(现在|当前)", normalized):
        return f"现在是{now.hour:02d}:{now.minute:02d}。"

    return None


def deduplicate_sentences(text: str) -> str:
    sentences = re.findall(r"[^\u3002\uff01\uff1f!?]+[\u3002\uff01\uff1f!?]?", text)
    if not sentences:
        return text.strip()

    seen = set()
    unique_sentences = []
    for sentence in sentences:
        normalized = re.sub(r"\s+", "", sentence).strip("\u3002\uff01\uff1f!?~ ")
        if not normalized or normalized in seen:
            continue
        seen.add(normalized)
        unique_sentences.append(sentence.strip())

    return "".join(unique_sentences).strip()


def sanitize_llm_response(text: str) -> str:
    cleaned = (text or "").strip()
    cleaned = re.sub(r"<think>.*?</think>", "", cleaned, flags=re.DOTALL | re.IGNORECASE)
    cleaned = re.sub(r"^(assistant|system|user)\s*:\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE00-\uFE0F]", "", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    cleaned = deduplicate_sentences(cleaned)
    return cleaned or "\u6211\u5728\uff0c\u6709\u4ec0\u4e48\u6211\u53ef\u4ee5\u5e2e\u4f60\u7684\uff1f"


@app.on_event("startup")
async def startup_event():
    global stt, llm, tts

    print("Initializing Wonder...")

    try:
        print(
            "Loading Whisper: "
            + os.getenv("WHISPER_MODEL", "base")
            + " on "
            + os.getenv("WHISPER_DEVICE", "cuda")
        )
        stt = SpeechToText(
            model_size=os.getenv("WHISPER_MODEL", "base"),
            device=os.getenv("WHISPER_DEVICE", "cuda"),
        )
    except Exception as e:
        print(f"ERR: STT unavailable: {e}")
        print("Speech recognition will be disabled.")
        stt = None

    try:
        print("Loading LLM...")
        llm = LLM(model=os.getenv("OLLAMA_MODEL", "llama3.2:3b"))
    except Exception as e:
        print(f"ERR: LLM unavailable: {e}")
        print("Make sure Ollama is running (ollama serve).")
        llm = None

    try:
        print("Loading local TTS...")
        tts = TextToSpeech(voice=os.getenv("PIPER_MODEL", "en_US-amy-medium"))
    except Exception as e:
        print(f"TTS Error: {e}")
        print("Text-to-speech will be disabled.")
        tts = None

    components_ok = sum(1 for c in [stt, llm, tts] if c is not None)
    status = "OK" if components_ok == 3 else "WARN"
    print(f"{status}: Wonder started ({components_ok}/3 components active)")


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    response: str
    audio_file: str = None


@app.get("/")
async def root():
    return {
        "status": "online",
        "message": "Wonder API is running",
        "components": {
            "stt": stt is not None,
            "llm": llm is not None,
            "tts": tts is not None,
        },
    }


@app.post("/voice-transcribe")
async def voice_transcribe(audio: UploadFile = File(...)):
    if stt is None:
        return {"error": "STT unavailable. Whisper was not loaded.", "transcription": None}

    audio_bytes = await audio.read()
    temp_audio = TEMP_AUDIO_DIR / f"{uuid.uuid4().hex}.wav"
    temp_audio.parent.mkdir(exist_ok=True)
    with open(temp_audio, "wb") as f:
        f.write(audio_bytes)

    try:
        transcription = await stt.transcribe_file_async(temp_audio)
    except Exception as e:
        print(f"ERR: STT Error: {e}")
        temp_audio.unlink(missing_ok=True)
        return {"error": f"Audio transcription error: {e}", "transcription": None}

    temp_audio.unlink(missing_ok=True)
    return {"transcription": transcription}


@app.post("/voice-chat")
async def voice_chat(
    text: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
):
    if llm is None:
        return {
            "error": "LLM unavailable. Make sure Ollama is running.",
            "transcription": None,
            "response": None,
            "audio_file": None,
        }

    image_b64 = None
    if image is not None:
        image_bytes = await image.read()
        image_b64 = base64.b64encode(image_bytes).decode("utf-8")

    user_message = text or ""
    user_message = user_message.strip()
    print(f"User{' (vision+voice)' if image_b64 else ''}: {user_message}")

    if not user_message:
        return {
            "error": "Empty message",
            "transcription": "",
            "response": "",
            "audio_file": None,
        }

    extracted_code = None
    if "reset" in user_message.lower():
        llm.reset_conversation()
        response_text = "\u5bf9\u8bdd\u5df2\u91cd\u7f6e\u3002"
    elif is_simple_greeting(user_message):
        response_text = "\u4f60\u597d\u5440\uff0c\u6709\u4ec0\u4e48\u6211\u53ef\u4ee5\u5e2e\u4f60\u5904\u7406\u7684\u5417\uff1f"
    elif (local_time_answer := try_handle_local_datetime_question(user_message)) is not None:
        response_text = local_time_answer
    else:
        kwargs = {}
        if image_b64:
            kwargs["images"] = [image_b64]
        llm_response = await llm.chat_async(user_message, **kwargs)
        response_text = llm_response["response"]
        if looks_mostly_english(response_text):
            llm_response = await llm.chat_async(
                "\u8bf7\u53ea\u7528\u4e2d\u6587\u91cd\u65b0\u56de\u7b54\u4e0a\u4e00\u53e5\uff0c\u4e0d\u8981\u4f7f\u7528\u82f1\u6587\u3002"
            )
            response_text = llm_response["response"]
        response_text = sanitize_llm_response(response_text)
        print(f"RAW AI: {response_text}")
        extracted_code = extract_code(response_text)
        if isinstance(extracted_code, list) and extracted_code:
            stdout, stderr = await run_ai_code_async(extracted_code[0])
            message_result = stdout.replace("\n", "") if stdout else ""
            if stderr:
                message_result += f"\uff08\u9519\u8bef\uff1a{stderr.strip()}\uff09"
            response_text = f"\u597d\u7684\uff0c{message_result}"

    audio_output = TEMP_AUDIO_DIR / f"response_{hash(response_text)}.wav"
    try:
        await tts.synthesize_async(response_text, output_file=str(audio_output))
    except Exception as e:
        print(f"TTS Error: {e}")
        audio_output = None

    return {
        "transcription": user_message,
        "response": response_text,
        "code": extracted_code[0] if isinstance(extracted_code, list) and extracted_code else None,
        "audio_file": f"/audio/{audio_output.name}" if audio_output else None,
    }


@app.get("/audio/{filename}")
async def get_audio(filename: str):
    file_path = (TEMP_AUDIO_DIR / filename).resolve()
    if not str(file_path).startswith(str(TEMP_AUDIO_DIR.resolve())):
        return {"error": "Invalid filename"}
    if file_path.exists():
        return FileResponse(
            file_path,
            media_type="audio/wav",
            headers={
                "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
                "Pragma": "no-cache",
                "Expires": "0",
            },
        )
    return {"error": "File not found"}


@app.post("/reset")
async def reset_conversation():
    if llm is None:
        return {"error": "LLM unavailable"}
    llm.reset_conversation()
    return {"message": "\u5bf9\u8bdd\u5df2\u91cd\u7f6e"}


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    if llm is None:
        await websocket.send_json({"error": "LLM unavailable. Make sure Ollama is running."})
        await websocket.close()
        return

    try:
        while True:
            data = await websocket.receive_text()
            if "reset" in data.lower():
                llm.reset_conversation()
                await websocket.send_json({"response": "\u5bf9\u8bdd\u5df2\u91cd\u7f6e\u3002"})
            elif is_simple_greeting(data):
                await websocket.send_json(
                    {"response": "\u4f60\u597d\u5440\uff0c\u6709\u4ec0\u4e48\u6211\u53ef\u4ee5\u5e2e\u4f60\u5904\u7406\u7684\u5417\uff1f"}
                )
            else:
                llm_response = llm.chat(data)
                await websocket.send_json(
                    {"response": sanitize_llm_response(llm_response["response"])}
                )
    except WebSocketDisconnect:
        print("Client disconnected")


if __name__ == "__main__":
    uvicorn.run(
        "api.api:app",
        host=os.getenv("API_HOST", "127.0.0.1"),
        port=int(os.getenv("API_PORT", 8000)),
        reload=True,
    )



