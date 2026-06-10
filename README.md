# Wonder

<p align="center">
  <img src="images/main.png" alt="Wonder" width="200"/>
</p>

涓€涓湰鍦拌繍琛岀殑妗岄潰 AI 鍔╂墜椤圭洰锛氬甫 3D VRM 瑙掕壊銆佽闊宠緭鍏ヨ緭鍑恒€佸浘鍍忕悊瑙ｏ紝浠ュ強绠€鍗曠殑妗岄潰鑷姩鍖栬兘鍔涖€?
褰撳墠杩欎唤鏂囨。浠ヤ綘鐜板湪杩欏鏈湴宸ョ▼涓哄噯锛岄噸鐐逛笉鏄睍绀轰粨搴擄紝鑰屾槸甯姪浣犲揩閫熺湅鎳傘€佺淮鎶ゅ拰缁х画鏀硅繖涓」鐩€?
---

## 椤圭洰绠€浠?
Wonder 鐢变笁閮ㄥ垎缁勬垚锛?
1. `frontend/src-tauri`
   - Tauri 妗岄潰澹?   - 璐熻矗鎶婂墠绔〉闈㈡墦鍖呮垚妗岄潰鎮诞绐?
2. `frontend`
   - Three.js + VRM 鍓嶇鐣岄潰
   - 璐熻矗浜虹墿鏄剧ず銆佹枃鏈緭鍏ャ€佸綍闊炽€佹憚鍍忓ご銆佸睆骞曞叡浜€佺姸鎬佹爮銆佽亰澶╄褰?
3. `backend`
   - FastAPI Python 鍚庣
   - 璐熻矗 STT銆丩LM銆乀TS銆佽亰澶╃紪鎺掋€侀煶棰戣緭鍑恒€佷唬鐮佹墽琛?
浣犵幇鍦ㄨ繖濂楀伐绋嬬殑鏍稿績鐩爣锛屽彲浠ョ畝鍗曠悊瑙ｆ垚锛?
`涓€涓湰鍦版闈?3D AI 瑙掕壊锛屽墠绔礋璐ｂ€滅湅璧锋潵鍍忓姪鎵嬧€濓紝鍚庣璐熻矗鈥滅湡鐨勮兘瀵硅瘽鍜岃璇濃€濄€俙

---

## 褰撳墠鎶€鏈爤

| 灞傜骇 | 鎶€鏈?|
|------|------|
| 妗岄潰澹?| Tauri 2 / Rust |
| 鍓嶇 | TypeScript / Vite / Three.js / `@pixiv/three-vrm` |
| 鍚庣 | Python / FastAPI / Uvicorn |
| 澶фā鍨?| Ollama |
| 璇煶璇嗗埆 | faster-whisper |
| 璇煶鍚堟垚 | MeloTTS / Piper |
| 瑙掕壊妯″瀷 | VRM |

---

## 椤圭洰鐩綍缁撴瀯

```text
Wonder/
鈹溾攢 README.md                         # 褰撳墠鏂囨。
鈹溾攢 images/                           # README 鐢ㄥ埌鐨勫浘鐗囦笌 GIF
鈹溾攢 backend/                          # Python 鍚庣
鈹? 鈹溾攢 .env                           # 杩愯閰嶇疆锛氭ā鍨嬨€佺鍙ｃ€佽瑷€銆佽鑹插悕绛?鈹? 鈹溾攢 main.py                        # 鍚庣鍏ュ彛锛屾鏌ヤ緷璧栧苟鍚姩 FastAPI
鈹? 鈹溾攢 requirements.txt               # Python 渚濊禆
鈹? 鈹溾攢 api/
鈹? 鈹? 鈹溾攢 __init__.py
鈹? 鈹? 鈹斺攢 api.py                      # 涓?API锛氳亰澶┿€佽浆鍐欍€侀煶棰戣繑鍥炪€侀噸缃瓑
鈹? 鈹溾攢 llm/
鈹? 鈹? 鈹溾攢 __init__.py
鈹? 鈹? 鈹溾攢 llm.py                      # Ollama 瀵硅瘽灏佽銆佷細璇濆巻鍙?鈹? 鈹? 鈹斺攢 system_prompt.txt           # 绯荤粺鎻愮ず璇嶆ā鏉?鈹? 鈹溾攢 speech/
鈹? 鈹? 鈹溾攢 __init__.py
鈹? 鈹? 鈹溾攢 stt.py                      # Whisper 璇煶璇嗗埆灏佽
鈹? 鈹? 鈹溾攢 tts.py                      # TTS 缁熶竴鍏ュ彛锛岃礋璐?Melo / Piper 閫夋嫨
鈹? 鈹? 鈹斺攢 melo_tts.py                 # MeloTTS 甯搁┗瀛愯繘绋?鈹? 鈹溾攢 utils/
鈹? 鈹? 鈹溾攢 __init__.py
鈹? 鈹? 鈹斺攢 executor.py                 # 鎵ц AI 鐢熸垚浠ｇ爜
鈹? 鈹溾攢 models/
鈹? 鈹? 鈹斺攢 piper/                      # Piper 妯″瀷鐩綍
鈹? 鈹溾攢 skills/                        # 棰勭暀鎵╁睍鐩綍
鈹? 鈹溾攢 temp_audio/                    # 杩愯鏃剁敓鎴愮殑 wav 鏂囦欢
鈹? 鈹溾攢 server.log                     # 璋冭瘯鏃ュ織
鈹? 鈹斺攢 tmp_worker_debug.py            # 涓存椂璋冭瘯鑴氭湰
鈹溾攢 frontend/                         # 鍓嶇涓庢闈?UI
鈹? 鈹溾攢 index.html                     # 椤甸潰楠ㄦ灦
鈹? 鈹溾攢 package.json                   # npm 鑴氭湰涓庝緷璧?鈹? 鈹溾攢 package-lock.json
鈹? 鈹溾攢 tsconfig.json
鈹? 鈹溾攢 vite.config.ts                 # Vite 閰嶇疆
鈹? 鈹溾攢 public/
鈹? 鈹? 鈹溾攢 models/
鈹? 鈹? 鈹? 鈹斺攢 wonder.vrm               # 褰撳墠榛樿 3D 瑙掕壊妯″瀷
鈹? 鈹? 鈹斺攢 assets/                     # 闈欐€佽祫婧?鈹? 鈹溾攢 src/
鈹? 鈹? 鈹溾攢 main.ts                     # 鍓嶇涓绘帶鍒跺櫒锛氳緭鍏ャ€丄PI 璋冪敤銆乁I 鐘舵€?鈹? 鈹? 鈹溾攢 avatar.ts                   # VRM 鍔犺浇銆佸姩浣滅姸鎬佹満銆佸彛鍨嬪悓姝?鈹? 鈹? 鈹溾攢 audio.ts                    # 楹﹀厠椋庡綍闊?鈹? 鈹? 鈹溾攢 webcam.ts                   # 鎽勫儚澶寸鐞?鈹? 鈹? 鈹溾攢 screen.ts                   # 灞忓箷鍏变韩绠＄悊
鈹? 鈹? 鈹斺攢 assets/                     # CSS / SVG 鍥炬爣
鈹? 鈹斺攢 src-tauri/
鈹?    鈹溾攢 tauri.conf.json             # 绐楀彛澶у皬銆侀€忔槑銆佺疆椤剁瓑閰嶇疆
鈹?    鈹溾攢 Cargo.toml                  # Rust 渚濊禆
鈹?    鈹溾攢 Cargo.lock
鈹?    鈹溾攢 build.rs
鈹?    鈹溾攢 capabilities/               # Tauri 鏉冮檺閰嶇疆
鈹?    鈹溾攢 icons/                      # 搴旂敤鍥炬爣
鈹?    鈹斺攢 src/
鈹?       鈹溾攢 main.rs                  # Tauri 鍙墽琛屽叆鍙?鈹?       鈹斺攢 lib.rs                   # Tauri 绐楀彛鍒濆鍖栦笌鎻掍欢娉ㄥ唽
```

> 鍚姩鍜屽仠姝㈣剼鏈笉鍦ㄨ繖涓洰褰曢噷锛岃€屾槸鍦ㄤ笂涓€绾э細
>
> - `X:\wonder\apps\assistant\start-Wonder.ps1`
> - `X:\wonder\apps\assistant\stop-Wonder.ps1`

---

## 椤圭洰妗嗘灦鍥?
```mermaid
flowchart LR
    A[Tauri 妗岄潰澹砛nfrontend/src-tauri] --> B[Three.js / VRM 鍓嶇\nfrontend/src/main.ts]
    B --> C[瑙掕壊娓叉煋涓庡姩浣淺nfrontend/src/avatar.ts]
    B --> D[褰曢煶杈撳叆\naudio.ts]
    B --> E[鎽勫儚澶?/ 灞忓箷鍏变韩\nwebcam.ts + screen.ts]

    D --> F[/POST /voice-transcribe\nbackend/api/api.py/]
    B --> G[/POST /voice-chat\nbackend/api/api.py/]
    E --> G

    F --> H[Whisper 璇嗗埆\nbackend/speech/stt.py]
    G --> I[LLM 璋冪敤\nbackend/llm/llm.py]
    I --> J[Ollama 鏈湴妯″瀷]
    G --> K[TTS 缁熶竴鍏ュ彛\nbackend/speech/tts.py]
    K --> L[MeloTTS 甯搁┗杩涚▼\nbackend/speech/melo_tts.py]
    K --> M[Piper 妯″瀷\nbackend/models/piper]
    G --> N[浠ｇ爜鎵ц鍣╘nbackend/utils/executor.py]
    G --> O[temp_audio/*.wav]
    O --> B
```

---

## 鏍稿績杩愯娴佺▼

### 1. 鏂囨湰瀵硅瘽妯″紡

鍓嶇鏂囨湰妗嗚緭鍏ュ唴瀹瑰悗锛?
1. `frontend/src/main.ts`
   - 鏀堕泦杈撳叆鏂囨湰
   - 璋冪敤 `POST /voice-chat`

2. `backend/api/api.py`
   - 鍋氳緭鍏ユ竻娲?   - 璋冪敤 `llm.chat_async()`
   - 鎷垮埌鍥炲鏂囨湰
   - 璋冪敤 `tts.synthesize_async()` 鐢熸垚闊抽
   - 杩斿洖鏂囨湰鍜岄煶棰戣矾寰?
3. 鍓嶇鏀跺埌杩斿洖鍚庯細
   - 鏇存柊鑱婂ぉ璁板綍
   - 鎾斁闊抽
   - 瑙﹀彂瑙掕壊璇磋瘽鍔ㄧ敾 / 鍙ｅ瀷鍚屾

### 2. 璇煶瀵硅瘽妯″紡

鎸変綇褰曢煶閿悗锛?
1. `frontend/src/audio.ts`
   - 褰曞埗楹﹀厠椋庨煶棰?
2. `frontend/src/main.ts`
   - 鍏堟妸闊抽鍙戝埌 `/voice-transcribe`
   - 杞垚鏂囧瓧鍚庡啀鍙戝埌 `/voice-chat`

3. `backend/api/api.py`
   - `voice-transcribe` 璋?`speech/stt.py`
   - `voice-chat` 璋?`llm.py + tts.py`

### 3. 鍥惧儚 / 鎽勫儚澶?/ 灞忓箷鍏变韩

濡傛灉鍚敤浜嗘憚鍍忓ご銆佸睆骞曞叡浜紝鎴栬€呮嫋鍏ュ浘鐗囷細

- 鍓嶇浼氭妸鍥惧儚涓€璧锋墦鍖呭埌 `/voice-chat`
- 鍚庣鎶婂浘鐗囪浆鎴?base64
- 鍐嶄紶缁欐敮鎸佽瑙夌殑 Ollama 妯″瀷

---

## 鍏抽敭鏂囦欢浣滅敤璇存槑

| 鏂囦欢 | 浣滅敤 | 浣犱竴鑸湪浠€涔堟儏鍐典笅鏀瑰畠 |
|------|------|------------------------|
| `backend/.env` | 鏁翠釜椤圭洰鐨勮繍琛岄厤缃?| 鏀规ā鍨嬨€佹敼瑙掕壊鍚嶃€佹敼绔彛銆佹敼璇█ |
| `backend/main.py` | 鍚庣鍚姩鍏ュ彛 | 鏀瑰悗绔惎鍔ㄦ柟寮?|
| `backend/api/api.py` | 鑱婂ぉ涓绘祦绋?| 鏀瑰洖澶嶉€昏緫銆佸姞鐗规畩瑙勫垯銆佽皟鎺ュ彛 |
| `backend/llm/llm.py` | Ollama 璋冪敤灏佽 | 鏀逛細璇濆巻鍙层€佹敼 LLM 璋冪敤鍙傛暟 |
| `backend/llm/system_prompt.txt` | 浜鸿鍜屽洖澶嶉鏍?| 鏀逛汉鏍笺€佽姘斻€佸洖澶嶉暱搴?|
| `backend/speech/stt.py` | Whisper 璇嗗埆 | 鏀?STT 妯″瀷銆佽澶囥€佽瑷€ |
| `backend/speech/tts.py` | 璇煶鍚堟垚缁熶竴鍏ュ彛 | 鏀?TTS 鏂规銆佽皟鎬ц兘 |
| `backend/speech/melo_tts.py` | 绂荤嚎涓枃 TTS 甯搁┗杩涚▼ | 鏀?MeloTTS 琛屼负 |
| `backend/utils/executor.py` | AI 浠ｇ爜鎵ц鍣?| 鏀硅嚜鍔ㄥ寲鎵ц閫昏緫 |
| `frontend/index.html` | 椤甸潰缁撴瀯 | 鏀规寜閽€佽緭鍏ユ銆佺姸鎬佸尯甯冨眬 |
| `frontend/src/main.ts` | 鍓嶇鎬绘帶 | 鏀规枃鏈緭鍏ャ€佺姸鎬佹爮銆丄PI 璋冪敤銆佸揩鎹烽敭 |
| `frontend/src/avatar.ts` | 浜虹墿鏄剧ず涓庡姩浣?| 鏀硅〃鎯呫€佸Э鎬併€佸彛鍨嬨€佹ā鍨嬭〃鐜?|
| `frontend/src/audio.ts` | 褰曢煶妯″潡 | 鏀瑰綍闊宠涓?|
| `frontend/src/webcam.ts` | 鎽勫儚澶存ā鍧?| 鏀规憚鍍忓ご閫夋嫨鍜岄噰鏍?|
| `frontend/src/screen.ts` | 灞忓箷鍏变韩妯″潡 | 鏀瑰睆骞曢噰闆嗛€昏緫 |
| `frontend/public/models/wonder.vrm` | 褰撳墠浜虹墿妯″瀷 | 鏇挎崲浜虹墿褰㈣薄 |
| `frontend/src-tauri/tauri.conf.json` | 妗岄潰绐椾綋閰嶇疆 | 鏀圭獥鍙ｅぇ灏忋€侀€忔槑銆佺疆椤躲€佹槸鍚﹀彲缂╂斁 |
| `frontend/src-tauri/src/lib.rs` | Tauri 鍒濆鍖?| 鏀圭獥鍙ｄ綅缃€佹彃浠舵帴鍏?|

---

## 蹇€熷畾浣嶏細鎯虫敼浠€涔堬紝鍘诲摢閲?
### 鏀瑰姪鎵嬪悕瀛?
鏀癸細

- `backend/.env`
  - `LLM_ASSISTANT_NAME`

### 鏀瑰ぇ妯″瀷

鏀癸細

- `backend/.env`
  - `OLLAMA_MODEL`

### 鏀瑰洖澶嶉鏍?/ 浜鸿

鏀癸細

- `backend/llm/system_prompt.txt`

### 鏀规枃鏈緭鍏ユ銆佸彂閫侀€昏緫銆佺姸鎬佹爮

鏀癸細

- `frontend/src/main.ts`

### 鏀逛汉鐗╁姩浣溿€佸彛鍨嬨€佸Э鍔?
鏀癸細

- `frontend/src/avatar.ts`

### 鎹汉鐗╂ā鍨?
鏇挎崲锛?
- `frontend/public/models/wonder.vrm`

鎴栬€呮敼锛?
- `frontend/src/main.ts`
  - `VRM_MODEL_PATH`

### 鏀圭獥鍙ｅぇ灏忋€侀攣瀹氬昂瀵搞€佺疆椤?
鏀癸細

- `frontend/src-tauri/tauri.conf.json`

---

## 褰撳墠椤圭洰鐨勬湰鍦拌繍琛屾柟寮?
浣犵幇鍦ㄨ繖濂楅」鐩帹鑽愰€氳繃澶栭儴鑴氭湰鍚姩锛?
```powershell
cd X:\wonder\apps\assistant
.\start-Wonder.ps1
```

鍋滄锛?
```powershell
cd X:\wonder\apps\assistant
.\stop-Wonder.ps1
```

---

## 鍓嶅悗绔垎鍒€庝箞鍚姩

### 鍚姩鍚庣

```powershell
cd X:\wonder\apps\assistant\Wonder\backend
.\.venv\Scripts\python.exe main.py
```

### 鍚姩鍓嶇妗岄潰搴旂敤

```powershell
cd X:\wonder\apps\assistant\Wonder\frontend
npm run tauri dev
```

### 鍓嶇鎵撳寘

```powershell
cd X:\wonder\apps\assistant\Wonder\frontend
npm run build
```

---

## 鐩墠鍜屽師濮嬩粨搴撶浉姣旓紝浣犺繖浠藉伐绋嬬殑閲嶇偣鍙樺寲

浣犲綋鍓嶆湰鍦板伐绋嬪凡缁忎笉鏄崟绾収鎼師濮嬩粨搴撲簡锛岃嚦灏戞湁杩欎簺鍏抽敭鍙樺寲锛?
1. 瀵硅瘽妯″瀷宸茬粡鍒囧埌鏈湴 Ollama
2. 涓枃 TTS 宸茬粡鍋忓悜 `MeloTTS` 璺嚎
3. 鍓嶇宸茬粡鍔犲叆鏂囨湰杈撳叆妯″紡
4. Tauri 绐楀彛宸茶鏀规垚鍥哄畾灏哄銆佺姝㈠弻鍑绘斁澶?5. 椤圭洰宸茬粡鏇村亸鍚戔€滄湰鍦版闈㈣鑹插姪鎵嬧€濓紝鑰屼笉鏄師濮嬫紨绀洪」鐩?
鎵€浠ュ悗闈㈢淮鎶ゆ椂锛屼笉瑕佸畬鍏ㄧ収鍘熶粨搴?README 鏉ョ湅锛屼紭鍏堢湅褰撳墠宸ョ▼鏂囦欢鏈韩銆?
---

## 宸茬煡娉ㄦ剰鐐?
### 1. `backend/api/api.py` 閲岀洰鍓嶆湁涔辩爜鐥曡抗

鎴戝湪姊崇悊缁撴瀯鏃剁湅鍒拌繖涓枃浠堕噷鏈変竴娈典腑鏂囨棩鏈?/ 鏄熸湡澶勭悊閫昏緫甯︿贡鐮侊紝鍚庨潰鏈€濂戒笓闂ㄦ竻鐞嗕竴娆°€?
### 2. 鏈満浠ｇ悊鍙兘褰卞搷鏈湴鎺ュ彛鎺掓煡

浣犳満鍣ㄩ噷褰撳墠瀛樺湪锛?
- `HTTP_PROXY=http://127.0.0.1:7890`
- `HTTPS_PROXY=http://127.0.0.1:7890`

鏈変簺鍛戒护琛屽伐鍏疯闂湰鍦?`127.0.0.1` 鏃朵篃浼氳浠ｇ悊璧帮紝鎺掓煡鎺ュ彛鏃惰娉ㄦ剰銆?
### 3. `backend` 寮€鍚儹閲嶈浇鏃讹紝涓存椂鑴氭湰浼氳Е鍙戦噸鍚?
濡傛灉鍦?`backend/` 鐩綍閲屼贡鏀句复鏃?`.py` 鏂囦欢锛孶vicorn 鍙兘浼氳嚜鍔ㄩ噸杞斤紝瀵艰嚧鎺掓煡杩囩▼鍙樹贡銆?
---

## 鍚庣画寤鸿

濡傛灉浣犳帴涓嬫潵鍑嗗缁х画鍋氳繖涓」鐩紝鎴戝缓璁寜杩欎釜椤哄簭鏁寸悊锛?
1. 娓呯悊 `backend/api/api.py` 鐨勪贡鐮佷笌鏃ユ湡閫昏緫
2. 鎶?`README` 鍐嶈ˉ涓€鐗堚€滆繍琛岄棶棰樻帓鏌ユ寚鍗椻€?3. 鎶婂墠绔枃鏈ā寮忓拰璇煶妯″紡褰诲簳鎷嗘竻
4. 鍐嶅幓鎹汉鐗╂ā鍨嬪拰缁х画璋冭鑹茶〃鐜?
---

## 鍙傝€冭祫婧?
- [Tauri](https://tauri.app/)
- [Three.js](https://threejs.org/)
- [three-vrm](https://github.com/pixiv/three-vrm)
- [FastAPI](https://fastapi.tiangolo.com/)
- [Ollama](https://ollama.com/)
- [faster-whisper](https://github.com/SYSTRAN/faster-whisper)
- [Piper](https://github.com/rhasspy/piper)


