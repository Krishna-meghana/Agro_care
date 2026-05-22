# AgriCast AI

A small full-stack app for:

- User registration and login
- Profile page
- Home page with real-time weather prediction
- Crop advisory with reasoning, confidence, limitations, and expert warnings
- Image-based crop disease prediction using Google AI Studio / Gemini API
- Optional Roboflow Hosted Inference fallback when no Google key is configured
- Telugu, Hindi, and English responses
- Modern responsive dashboard with dark/light mode
- AI farmer chat assistant
- Weather-aware irrigation, spray, heat, and rain guidance
- Local scan history and saved reports in the browser

## Run

```powershell
npm start
```

Open:

```text
http://localhost:3000
```

## Google AI Studio API key

Set one of these environment variables before starting the server:

```powershell
$env:GOOGLE_AI_STUDIO_API_KEY="your_api_key_here"
npm start
```

or:

```powershell
$env:GEMINI_API_KEY="your_api_key_here"
npm start
```

If no key is set, the crop prediction page still works with a local fallback response so the app can be tested.

Optional model override:

```powershell
$env:GEMINI_MODEL="gemini-2.5-flash"
```

Keep the key in the backend environment only. Do not paste it into frontend files.

You can also create a local `.env` file:

```text
GOOGLE_AI_STUDIO_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-2.5-flash
GOOGLE_AI_STUDIO_HOURLY_LIMIT=12
CROP_CACHE_TTL_MS=86400000
ROBOFLOW_API_KEY=your_roboflow_api_key_here
ROBOFLOW_ENDPOINT=https://classify.roboflow.com/your-project-slug/version
ROBOFLOW_MODEL_ID=your-project-slug/version
ROBOFLOW_TASK=classification
ROBOFLOW_CONFIDENCE=40
ROBOFLOW_OVERLAP=30
```

`.env` is ignored by git.

The crop disease scanner uses Google AI Studio first when `GOOGLE_AI_STUDIO_API_KEY` is present. To reduce usage, the browser resizes uploads before sending them, the server caches identical image/context scans for `CROP_CACHE_TTL_MS`, and each login is limited by `GOOGLE_AI_STUDIO_HOURLY_LIMIT` per hour. Re-scanning the same image and details returns the cached result instead of calling Gemini again.

Roboflow is optional now. It is only used for image scans when no Google AI Studio key is available. The easiest setup is to copy the hosted inference URL from Roboflow Deploy/cURL and put it in `ROBOFLOW_ENDPOINT`, for example `https://classify.roboflow.com/tomato-leaf-disease/3`. You can alternatively use `ROBOFLOW_MODEL_ID=tomato-leaf-disease/3`. Use `ROBOFLOW_TASK=classification` for disease classification models or `ROBOFLOW_TASK=detection` for object detection models.

## Data Storage

Users are stored in:

```text
data/users.json
```

Passwords are stored as salted hashes, not plain text.
