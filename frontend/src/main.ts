import * as THREE from "three";
import Avatar from "./avatar.ts";
import { LogicalPosition } from "@tauri-apps/api/dpi";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { WebcamManager } from "./webcam.ts";
import { ScreenShareManager } from "./screen.ts";
import { AudioRecorder } from "./audio.ts";

// ========== CONFIG ==========
const DEFAULT_API_URL: string = "http://127.0.0.1:8003";
const WINDOW_POSITION_STORAGE_KEY = "wonder_window_position";
const WINDOW_DRAG_BLOCKERS = [
  "#controls",
  "#settings-overlay",
  "#settings-modal",
  "#chat-input-wrap",
  "#transcript",
  "#loading",
  "button",
  "input",
  "select",
  "textarea",
  "label",
  "video",
  "audio",
  "img",
].join(", ");
const appWindow = getCurrentWindow();

function resolveInitialApiUrl(): string {
  const saved = (localStorage.getItem("api_url") || "").trim().replace(/\/+$/, "");
  if (!saved) return DEFAULT_API_URL;

  // Migrate stale local dev ports from earlier setup attempts.
  const staleLocalUrls = new Set([
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    "http://localhost:8001",
    "http://127.0.0.1:8001",
    "http://localhost:8002",
    "http://127.0.0.1:8002",
  ]);

  if (staleLocalUrls.has(saved)) {
    localStorage.setItem("api_url", DEFAULT_API_URL);
    return DEFAULT_API_URL;
  }

  return saved;
}

let API_URL: string = resolveInitialApiUrl();
const VRM_MODEL_PATH: string = "/models/wonder.vrm";

function parseSavedWindowPosition(): { x: number; y: number } | null {
  const savedPosition = localStorage.getItem(WINDOW_POSITION_STORAGE_KEY);
  if (!savedPosition) return null;

  try {
    const parsed = JSON.parse(savedPosition) as { x?: number; y?: number };
    if (typeof parsed.x === "number" && typeof parsed.y === "number") {
      return { x: parsed.x, y: parsed.y };
    }
  } catch (error) {
    console.warn("Failed to parse saved window position:", error);
  }

  localStorage.removeItem(WINDOW_POSITION_STORAGE_KEY);
  return null;
}

function isWindowDragBlocked(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.closest(WINDOW_DRAG_BLOCKERS) !== null;
}

function isTextInputTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;

  return (
    target.closest(
      "input, textarea, select, [contenteditable='true'], #chat-input-wrap, #settings-overlay",
    ) !== null
  );
}

function isTextChatMode(): boolean {
  return getComputedStyle(micBtn).display === "none";
}

async function restoreSavedWindowPosition() {
  const savedPosition = parseSavedWindowPosition();
  if (!savedPosition) return;

  await appWindow.setPosition(new LogicalPosition(savedPosition.x, savedPosition.y));
}

async function initializeWindowDragging() {
  document.addEventListener("mousedown", async (event) => {
    if (event.button !== 0 || isWindowDragBlocked(event.target)) return;

    try {
      await appWindow.startDragging();
    } catch (error) {
      console.debug("Window dragging is unavailable in this context:", error);
    }
  });

  try {
    await restoreSavedWindowPosition();

    await appWindow.onMoved(async ({ payload: position }) => {
      try {
        const scaleFactor = await appWindow.scaleFactor();
        const logicalPosition = position.toLogical(scaleFactor);
        localStorage.setItem(
          WINDOW_POSITION_STORAGE_KEY,
          JSON.stringify({ x: logicalPosition.x, y: logicalPosition.y }),
        );
      } catch (error) {
        console.warn("Failed to persist window position:", error);
      }
    });
  } catch (error) {
    console.debug("Window position persistence is unavailable in this context:", error);
  }

  document.addEventListener("dblclick", (event) => {
    if (!isWindowDragBlocked(event.target)) {
      event.preventDefault();
      event.stopPropagation();
    }
  });
}


// ========== UI ELEMENTS ==========
const micBtn: HTMLElement = document.getElementById("mic-btn");
const statusDiv: HTMLElement = document.getElementById("status");
const transcriptDiv: HTMLElement = document.getElementById("transcript");
const audioPlayer: HTMLAudioElement = document.getElementById("audio-player") as HTMLAudioElement;
const loadingDiv: HTMLElement = document.getElementById("loading");
const dropZone: HTMLElement = document.getElementById('vrm-canvas');
const imageElement: HTMLImageElement = document.getElementById("image-element") as HTMLImageElement;
const webcamBtn: HTMLElement = document.getElementById("webcam-btn");
const screenShareBtn: HTMLElement = document.getElementById("screen-share-btn");
const webcamVideo: HTMLVideoElement = document.getElementById("webcam") as HTMLVideoElement;
const screenShareVideo: HTMLVideoElement = document.getElementById("screen-share") as HTMLVideoElement;
const settingsBtn: HTMLElement = document.getElementById("settings-btn");
const settingsOverlay: HTMLElement = document.getElementById("settings-overlay");
const settingsSaveBtn: HTMLElement = document.getElementById("settings-save-btn");
const apiUrlInput: HTMLInputElement = document.getElementById("api-url-input") as HTMLInputElement;
const webcamSelect: HTMLSelectElement = document.getElementById("webcam-select") as HTMLSelectElement;
const micSelect: HTMLSelectElement = document.getElementById("mic-select") as HTMLSelectElement;

// ========== STATE ==========
let imageObject: File = null;

const avatar = new Avatar("vrm-canvas", VRM_MODEL_PATH, loadingDiv);
const savedDeviceId = localStorage.getItem("webcam_device_id") || undefined;
const webcam = new WebcamManager(
  webcamVideo,
  document.getElementById("vrm-canvas"),
  savedDeviceId
);
const screenShare = new ScreenShareManager(
  screenShareVideo,
  document.getElementById("vrm-canvas"),
  {
    callbacks: {
      onStart: () => {
        screenShareBtn.classList.add("active");
      },
      onStop: () => {
        screenShareBtn.classList.remove("active");
      },
      onError: (error) => {
        console.error("Screen share error:", error);
        screenShareBtn.classList.remove("active");
      },
    },
  }
);
const recorder = new AudioRecorder({
  deviceId: localStorage.getItem("mic_device_id") || undefined,
  onStart: () => {
    avatar.setAnimationState("listening");
    micBtn.classList.add("recording");
    statusDiv.textContent = "Listen...";
  },
  onStop: async (audioBlob) => {
    micBtn.classList.remove("recording");
    statusDiv.textContent = "";
    await sendAudioToBackend(audioBlob);
  },
  onError: (error) => {
    console.error("Error:", error);
    statusDiv.textContent = "No Mic";
  },
});

avatar.animate();
void initializeWindowDragging();

// Window resize
window.addEventListener("resize", () => {
  avatar.camera.aspect = avatar.canvas.clientWidth / avatar.canvas.clientHeight;
  avatar.camera.updateProjectionMatrix();
  avatar.renderer.setSize(window.innerWidth, window.innerHeight);
});

async function toggleCamera() {
  if (!webcam.isActive && screenShare.isActive) {
    screenShare.stop();
  }

  await webcam.toggle();
  avatar.camera.aspect = avatar.canvas.clientWidth / avatar.canvas.clientHeight;
  avatar.camera.updateProjectionMatrix();
  avatar.renderer.setSize(avatar.canvas.clientWidth, avatar.canvas.clientHeight);
}

async function toggleScreenShare() {
  if (!screenShare.isActive && webcam.isActive) {
    webcam.stop();
  }

  await screenShare.toggle();
  avatar.camera.aspect = avatar.canvas.clientWidth / avatar.canvas.clientHeight;
  avatar.camera.updateProjectionMatrix();
  avatar.renderer.setSize(avatar.canvas.clientWidth, avatar.canvas.clientHeight);
}



// ========== AUDIO RECORDING ==========
async function startRecording() {
  audioPlayer.pause();
  avatar.doLipSync('', null);
  await recorder.start();  
}

function stopRecording() {
  recorder.stop();
}

async function sendAudioToBackend(audioBlob) {
  const audioData = new FormData();
  const formData = new FormData();
  audioData.append("audio", audioBlob, "recording.wav");

  // Priority: screen share frame > webcam frame > dropped/pasted image
  if (screenShare.isActive && imageObject === null) {
    const frameBlob = await screenShare.captureFrame();
    if (frameBlob) {
      formData.append("image", frameBlob, "screen_frame.jpg");
    }
  } else if (webcam.isActive && imageObject === null) {
    const frameBlob = await webcam.captureFrame();
    if (frameBlob) {
      formData.append("image", frameBlob, "webcam_frame.jpg");
    }
  } else if (imageObject) {
    formData.append("image", imageObject, imageObject.name);
  }

  try {
    // think
    avatar.setAnimationState("thinking");

    const transcriptionResponse = await fetch(`${API_URL}/voice-transcribe`, {
      method: "POST",
      body: audioData,
    });

    if (!transcriptionResponse.ok) {
      throw new Error(`HTTP error! status: ${transcriptionResponse.status}`);
    }

    const dataTranscription = await transcriptionResponse.json();
    console.log("Risposta backend:", dataTranscription);

    statusDiv.classList.remove("processing");

    // Mostra trascrizione
    if (dataTranscription.transcription) {
      addTranscriptEntry(dataTranscription.transcription, true);
    }

    if (
      typeof dataTranscription.transcription !== "string" ||
      dataTranscription.transcription.trim() === ""
    ) {
      statusDiv.textContent = dataTranscription.error ? "No speech detected" : "";
      avatar.setAnimationState("idle");
      return;
    }

    formData.append("text", dataTranscription.transcription);

    const LLMResponse = await fetch(`${API_URL}/voice-chat`, {
      method: "POST",
      body: formData,
    });
    if (!LLMResponse.ok) {
      throw new Error(`HTTP error! status: ${LLMResponse.status}`);
    }
    const data = await LLMResponse.json();

    // Riproduci audio risposta e avvia lip sync
    if (data.audio_file) {
      avatar.setAnimationState("speaking");
      playAudio(`${API_URL}${data.audio_file}`);
      avatar.doLipSync(data.response, audioPlayer);
    }

    if (data.response) {
      addTranscriptEntry(data.response, false);
    }


  } catch (error) {
    console.error("Errore comunicazione backend:", error);
    statusDiv.classList.remove("processing");
    avatar.setAnimationState("idle");
    addTranscriptEntry("鉂?Mmm, something went wrong...", false);
  }
}


function addTranscriptEntry(text, isUser = true) {
  if (!text) return;
  const entry = document.createElement("div");
  entry.className = `transcript-text tilt-in-fwd-tr ${isUser ? "user-text" : "ai-text"}`;
  entry.textContent = text;
  transcriptDiv.appendChild(entry);
  transcriptDiv.scrollTop = transcriptDiv.scrollHeight;
}

function playAudio(audioUrl) {
  audioPlayer.src = audioUrl;
  audioPlayer.play();
}

// ========== LIP SYNC (Advanced with visemes) ==========


// ========== EVENT LISTENERS ==========
// Mouse/Touch events per pulsante microfono
micBtn.addEventListener("mousedown", startRecording);
micBtn.addEventListener("mouseup", stopRecording);
micBtn.addEventListener("mouseleave", () => {
  if (recorder.isRecording) stopRecording();
});

// Touch events per mobile
micBtn.addEventListener("touchstart", (e) => {
  e.preventDefault();
  startRecording();
});
micBtn.addEventListener("touchend", (e) => {
  e.preventDefault();
  stopRecording();
});

// Keyboard
document.addEventListener("keydown", (e) => {
  if (isTextChatMode() || isTextInputTarget(e.target) || isTextInputTarget(document.activeElement)) {
    return;
  }
  if (e.code === "Space" && !recorder.isRecording) {
    e.preventDefault();
    startRecording();
  }
});

document.addEventListener("keyup", (e) => {
  if (isTextChatMode() || isTextInputTarget(e.target) || isTextInputTarget(document.activeElement)) {
    return;
  }
  if (e.code === "Space" && recorder.isRecording) {
    e.preventDefault();
    stopRecording();
  }
});

audioPlayer.addEventListener("pause", () => {
  avatar.setAnimationState("idle");
});


audioPlayer.addEventListener("ended", () => {
  avatar.setAnimationState("idle");
});



// Prevent default drag behaviors
['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
  dropZone.addEventListener(eventName, (e) => e.preventDefault());
});

dropZone.addEventListener("dblclick", (event) => {
  event.preventDefault();
});

// drop zone + animation
['dragenter', 'dragover'].forEach(eventName => {
  dropZone.addEventListener(eventName, () => {
    avatar.setAnimationState('grabbing');
  });
});

['dragleave', 'drop'].forEach(eventName => {
  dropZone.addEventListener(eventName, () => {
    avatar.setAnimationState('idle');
  });
});

// drop
dropZone.addEventListener('drop', (e) => {
  const files = e.dataTransfer.files;
  if (files.length > 0 && files[0].type.startsWith('image/')) {
    imageObject = files[0];
    imageElement.style.display = "block";
    imageElement.src = URL.createObjectURL(imageObject);

    avatar.customTexture = new THREE.TextureLoader();
    avatar.customTexture.load(URL.createObjectURL(imageObject), (texture) => {
      avatar.customTexture = texture;
    });
  } else {
    alert('Trascina un file immagine valido!');
  }
});

imageElement.addEventListener('click', () => {

  imageElement.style.display = "none";
  imageObject = null;
  avatar.customTexture = null;
});

document.addEventListener("paste", (event) => {
  const items = event.clipboardData.items;

  for (const item of items) {
    if (item.type.startsWith("image/")) {
      const file = item.getAsFile();
      imageObject = file;
      imageElement.style.display = "block";
      imageElement.src = URL.createObjectURL(imageObject);
      avatar.customTexture = new THREE.TextureLoader();
      avatar.customTexture.load(URL.createObjectURL(imageObject), (texture) => {
        avatar.customTexture = texture;
      });
    }
  }
});

webcamBtn.addEventListener("click", () => {
  toggleCamera();
});

screenShareBtn.addEventListener("click", () => {
  toggleScreenShare();
});

// ========== SETTINGS ==========
async function populateWebcamSelect() {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = devices.filter(d => d.kind === "videoinput");
    webcamSelect.innerHTML = '<option value="">Default</option>';
    for (const device of videoDevices) {
      const opt = document.createElement("option");
      opt.value = device.deviceId;
      opt.textContent = device.label || `Camera ${webcamSelect.options.length}`;
      webcamSelect.appendChild(opt);
    }
    const saved = localStorage.getItem("webcam_device_id");
    if (saved) webcamSelect.value = saved;
  } catch (e) {
    console.error("Failed to enumerate webcams:", e);
  }
}

async function populateMicSelect() {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const audioDevices = devices.filter(d => d.kind === "audioinput");
    micSelect.innerHTML = '<option value="">Default</option>';
    for (const device of audioDevices) {
      const opt = document.createElement("option");
      opt.value = device.deviceId;
      opt.textContent = device.label || `Microphone ${micSelect.options.length}`;
      micSelect.appendChild(opt);
    }
    const saved = localStorage.getItem("mic_device_id");
    if (saved) micSelect.value = saved;
  } catch (e) {
    console.error("Failed to enumerate microphones:", e);
  }
}

async function openSettings() {
  apiUrlInput.value = API_URL;
  await Promise.all([populateWebcamSelect(), populateMicSelect()]);
  settingsOverlay.classList.remove("hidden");
}

function saveSettings() {
  const url = apiUrlInput.value.trim().replace(/\/+$/, "");
  if (!url) return;
  API_URL = url;
  localStorage.setItem("api_url", API_URL);
  const selectedDevice = webcamSelect.value;
  if (selectedDevice) {
    localStorage.setItem("webcam_device_id", selectedDevice);
  } else {
    localStorage.removeItem("webcam_device_id");
  }
  webcam.setDeviceId(selectedDevice || undefined);
  const selectedMic = micSelect.value;
  if (selectedMic) {
    localStorage.setItem("mic_device_id", selectedMic);
  } else {
    localStorage.removeItem("mic_device_id");
  }
  recorder.setDeviceId(selectedMic || undefined);
  settingsOverlay.classList.add("hidden");
}

settingsBtn.addEventListener("click", openSettings);
settingsSaveBtn.addEventListener("click", saveSettings);
settingsOverlay.addEventListener("click", (e) => {
  if (e.target === settingsOverlay && API_URL) settingsOverlay.classList.add("hidden");
});
apiUrlInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") saveSettings();
});

// Show settings on first launch if no URL saved
if (!API_URL) openSettings();

// ========== EXPRESSIONS (bonus) ==========
setInterval(() => {
  if (!avatar.currentVrm || !avatar.currentVrm.expressionManager) return;

  const expressions = ["happy", "relaxed", "neutral"];
  const randomExp =
    expressions[Math.floor(Math.random() * expressions.length)];

  avatar.currentVrm.expressionManager.setValue(randomExp, 0.3);

  setTimeout(() => {
    avatar.currentVrm.expressionManager.setValue(randomExp, 0);
  }, 2000);
}, 10000);

// ==== CHAT INPUT ====
const chatInput = document.getElementById("chat-input") as HTMLInputElement;
const chatSend = document.getElementById("chat-send") as HTMLButtonElement;
micBtn.style.display = "none";
let isSendingChat = false;

async function sendChatMessage() {
  const text = chatInput.value.trim();
  if (!text || chatSend.disabled || isSendingChat) return;
  isSendingChat = true;
  chatInput.value = "";
  chatSend.disabled = true;

  addTranscript("user", text);
  statusDiv.textContent = `Thinking... (${API_URL})`;
  avatar.setAnimationState("thinking");

  try {
    const fd = new FormData();
    fd.append("text", text);
    const resp = await fetch(API_URL + "/voice-chat", { method: "POST", body: fd });
    if (!resp.ok) throw new Error("HTTP " + resp.status);
    const data = await resp.json();
    console.log("voice-chat response from", API_URL, data);
    const reply = data.response || data.text || "";
    addTranscript("ai", reply);
    statusDiv.textContent = `Reply from ${API_URL}`;
    avatar.setAnimationState("idle");

    if (data.audio_file) {
      const audioUrl = `${API_URL}${data.audio_file}?t=${Date.now()}`;
      audioPlayer.src = audioUrl;
      audioPlayer.onloadedmetadata = () => avatar.doLipSync("", audioPlayer);
      audioPlayer.play().catch(() => {});
    }
  } catch (e) {
    console.error("Chat error:", e);
    statusDiv.textContent = "Error";
    avatar.setAnimationState("idle");
  }
  chatSend.disabled = false;
  isSendingChat = false;
}

chatSend.onclick = () => {
  void sendChatMessage();
};
chatInput.onkeydown = (e) => {
  if (e.key === "Enter") { e.preventDefault(); sendChatMessage(); }
};

function addTranscript(type: "user" | "ai", text: string) {
  const div = document.createElement("div");
  div.className = "transcript-text " + (type === "user" ? "user-text" : "ai-text");
  div.textContent = (type === "user" ? "你：" : "") + text;
  transcriptDiv.appendChild(div);
  transcriptDiv.scrollTop = transcriptDiv.scrollHeight;
}

chatInput.focus();

