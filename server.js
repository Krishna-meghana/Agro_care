const http = require("http");
const fsSync = require("fs");
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const sessions = new Map();
const cropPredictionCache = new Map();
const aiUsageWindows = new Map();

const CROP_CACHE_TTL_MS = Number(process.env.CROP_CACHE_TTL_MS || 1000 * 60 * 60 * 24);
const CROP_CACHE_MAX_ITEMS = Number(process.env.CROP_CACHE_MAX_ITEMS || 75);
const AI_USAGE_WINDOW_MS = Number(process.env.AI_USAGE_WINDOW_MS || 1000 * 60 * 60);
const GOOGLE_AI_STUDIO_HOURLY_LIMIT = Number(process.env.GOOGLE_AI_STUDIO_HOURLY_LIMIT || 12);
const CROP_ANALYSIS_KEYS = [
  "diseaseName",
  "confidencePercentage",
  "cropHealthStatus",
  "detectedIssues",
  "symptoms",
  "recommendedTreatment",
  "preventionMethods",
  "recommendedCrops",
  "reasoning",
  "confidence",
  "limitations",
  "weatherGuidance",
  "irrigationTiming",
  "fertilizerAdvice",
  "pestDiseaseRisks",
  "urgentWarnings",
  "expertAdviceRequired",
  "nextSteps",
  "localizedSummary"
];

function loadEnvFile() {
  const envPath = path.join(ROOT, ".env");
  if (!fsSync.existsSync(envPath)) return;
  const lines = fsSync.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, "");
    if (key && !process.env[key]) process.env[key] = value;
  }
}

loadEnvFile();

const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || "local-dev-session-secret-change-me";

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml"
};

async function ensureStorage() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(USERS_FILE);
  } catch {
    await fs.writeFile(USERS_FILE, "[]\n");
  }
}

async function readUsers() {
  await ensureStorage();
  const data = await fs.readFile(USERS_FILE, "utf8");
  return JSON.parse(data || "[]");
}

async function writeUsers(users) {
  await ensureStorage();
  await fs.writeFile(USERS_FILE, `${JSON.stringify(users, null, 2)}\n`);
}

function json(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 8_000_000) {
        req.destroy();
        reject(new Error("Request body is too large"));
      }
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;
  const incoming = crypto.scryptSync(password, salt, 64);
  const saved = Buffer.from(hash, "hex");
  return saved.length === incoming.length && crypto.timingSafeEqual(saved, incoming);
}

function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    location: user.location,
    createdAt: user.createdAt
  };
}

function createSession(userId) {
  const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 7;
  const payload = `${userId}.${expiresAt}`;
  const signature = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
  const token = `${payload}.${signature}`;
  sessions.set(token, { userId, createdAt: Date.now(), expiresAt });
  return token;
}

async function getAuthedUser(req) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  let session = sessions.get(token);
  if (!session && token.split(".").length === 3) {
    const [userId, expiresAt, signature] = token.split(".");
    const payload = `${userId}.${expiresAt}`;
    const expected = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
    const validSignature =
      signature.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
    if (validSignature && Number(expiresAt) > Date.now()) {
      session = { userId, createdAt: Date.now(), expiresAt: Number(expiresAt) };
    }
  }
  if (!session || session.expiresAt < Date.now()) return null;
  const users = await readUsers();
  return users.find(user => user.id === session.userId) || null;
}

async function geocodeLocation(location) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", location);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");
  const response = await fetch(url);
  if (!response.ok) throw new Error("Unable to find that location");
  const data = await response.json();
  if (!data.results?.length) throw new Error("Location was not found");
  return data.results[0];
}

async function reverseGeocodeCoordinates(latitude, longitude) {
  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("lat", String(latitude));
  url.searchParams.set("lon", String(longitude));
  url.searchParams.set("zoom", "10");
  url.searchParams.set("addressdetails", "1");

  const response = await fetch(url, {
    headers: {
      "User-Agent": "AgriCast-Crop-Doctor/1.0"
    }
  });
  if (!response.ok) throw new Error("Unable to name current location");

  const data = await response.json();
  const address = data.address || {};
  const city =
    address.city ||
    address.town ||
    address.village ||
    address.municipality ||
    address.county ||
    data.name ||
    "Current location";
  const state = address.state || address.region || "";
  const country = address.country || "";
  return [city, state, country].filter(Boolean).join(", ");
}

async function getWeather(query) {
  const latitude = Number(query.get("latitude"));
  const longitude = Number(query.get("longitude"));
  const hasCoordinates =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;
  const location = query.get("location") || "Hyderabad";
  const place = hasCoordinates
    ? {
        latitude,
        longitude,
        name: query.get("label") || "Current location",
        admin1: "",
        country: ""
      }
    : await geocodeLocation(location);
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", place.latitude);
  url.searchParams.set("longitude", place.longitude);
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m");
  url.searchParams.set("hourly", "temperature_2m,precipitation_probability,relative_humidity_2m");
  url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max");
  url.searchParams.set("forecast_days", "5");
  url.searchParams.set("timezone", "auto");
  const response = await fetch(url);
  if (!response.ok) throw new Error("Weather service is unavailable");
  const forecast = await response.json();
  let detectedLocationName = query.get("label") || "Current location";
  if (hasCoordinates) {
    try {
      detectedLocationName = await reverseGeocodeCoordinates(latitude, longitude);
    } catch {
      detectedLocationName = `${detectedLocationName} (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`;
    }
  }
  const displayLocation = hasCoordinates
    ? detectedLocationName
    : `${place.name}${place.admin1 ? `, ${place.admin1}` : ""}, ${place.country}`;
  return {
    location: displayLocation,
    coordinates: { latitude: place.latitude, longitude: place.longitude },
    current: forecast.current,
    units: forecast.current_units,
    daily: forecast.daily
  };
}

function languageName(code) {
  const languages = {
    en: "English",
    hi: "Hindi",
    te: "Telugu"
  };
  return languages[code] || "English";
}

function getAiKeyStatus() {
  const keyName = process.env.GOOGLE_AI_STUDIO_API_KEY
    ? "GOOGLE_AI_STUDIO_API_KEY"
    : process.env.GEMINI_API_KEY
      ? "GEMINI_API_KEY"
      : "";
  return {
    configured: Boolean(keyName),
    keyName,
    envFilePresent: fsSync.existsSync(path.join(ROOT, ".env"))
  };
}

function getRoboflowStatus() {
  const apiKey = process.env.ROBOFLOW_API_KEY || "";
  const modelId = process.env.ROBOFLOW_MODEL_ID || "";
  const endpoint = process.env.ROBOFLOW_ENDPOINT || "";
  const hasRealApiKey = Boolean(apiKey && !apiKey.includes("replace_with") && !apiKey.includes("your_roboflow"));
  const hasRealModelId = Boolean(modelId && !modelId.includes("your-project") && modelId.includes("/"));
  const hasEndpoint = Boolean(endpoint && endpoint.includes("roboflow.com") && !endpoint.includes("your-project"));
  const taskFromEndpoint = endpoint.includes("detect.roboflow.com")
    ? "detection"
    : endpoint.includes("classify.roboflow.com")
      ? "classification"
      : endpoint.includes("segment.roboflow.com")
        ? "segmentation"
        : endpoint.includes("outline.roboflow.com")
          ? "instance"
          : "";
  return {
    configured: hasRealApiKey && (hasRealModelId || hasEndpoint),
    hasApiKey: hasRealApiKey,
    hasModelId: hasRealModelId || hasEndpoint,
    modelId,
    endpoint: endpoint ? endpoint.replace(/api_key=[^&]+/i, "api_key=***") : "",
    task: taskFromEndpoint || process.env.ROBOFLOW_TASK || "classification"
  };
}

function normalizeImagePayload(image) {
  if (!image || !image.data || !image.mimeType) return null;
  const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  if (!allowedTypes.has(image.mimeType)) {
    throw new Error("Only JPG, PNG, and WEBP images are supported.");
  }
  return {
    mimeType: image.mimeType,
    data: String(image.data).replace(/^data:[^;]+;base64,/, "")
  };
}

function stableCropContext(input) {
  return {
    language: input.language || "en",
    location: input.location || "",
    cropName: input.cropName || "",
    soilType: input.soilType || "",
    season: input.season || "",
    ph: input.ph || "",
    nitrogen: input.nitrogen || "",
    phosphorus: input.phosphorus || "",
    potassium: input.potassium || "",
    temperature: input.temperature || "",
    humidity: input.humidity || "",
    rainfall: input.rainfall || "",
    farmSize: input.farmSize || "",
    advisoryQuestion: input.advisoryQuestion || "",
    weather: summarizeWeather(input.weather)
  };
}

function cacheKeyForCropPrediction(input, image) {
  const hash = crypto.createHash("sha256");
  hash.update(image ? image.mimeType : "no-image");
  hash.update(".");
  hash.update(image ? image.data : "");
  hash.update(".");
  hash.update(JSON.stringify(stableCropContext(input)));
  return hash.digest("hex");
}

function getCachedCropPrediction(cacheKey) {
  const cached = cropPredictionCache.get(cacheKey);
  if (!cached) return null;
  if (Date.now() - cached.createdAt > CROP_CACHE_TTL_MS) {
    cropPredictionCache.delete(cacheKey);
    return null;
  }
  return { ...cached.payload, cached: true };
}

function setCachedCropPrediction(cacheKey, payload) {
  cropPredictionCache.set(cacheKey, { createdAt: Date.now(), payload });
  while (cropPredictionCache.size > CROP_CACHE_MAX_ITEMS) {
    const oldestKey = cropPredictionCache.keys().next().value;
    cropPredictionCache.delete(oldestKey);
  }
}

function checkAiUsageLimit(userId) {
  const limit = Number.isFinite(GOOGLE_AI_STUDIO_HOURLY_LIMIT) ? GOOGLE_AI_STUDIO_HOURLY_LIMIT : 12;
  if (limit <= 0) return;

  const now = Date.now();
  const usage = aiUsageWindows.get(userId) || { startedAt: now, count: 0 };
  if (now - usage.startedAt > AI_USAGE_WINDOW_MS) {
    aiUsageWindows.set(userId, { startedAt: now, count: 1 });
    return;
  }

  if (usage.count >= limit) {
    const waitMinutes = Math.max(1, Math.ceil((AI_USAGE_WINDOW_MS - (now - usage.startedAt)) / 60000));
    const error = new Error(`Google AI Studio usage limit reached for this login. Try again in about ${waitMinutes} minute(s), or rescan the same image to use the cached result.`);
    error.statusCode = 429;
    throw error;
  }

  usage.count += 1;
  aiUsageWindows.set(userId, usage);
}

function roboflowBaseUrl(task) {
  const routes = {
    classification: "https://classify.roboflow.com",
    detection: "https://detect.roboflow.com",
    segmentation: "https://segment.roboflow.com",
    instance: "https://outline.roboflow.com"
  };
  return routes[task] || routes.classification;
}

function topRoboflowPrediction(result) {
  if (Array.isArray(result.predictions)) {
    return result.predictions
      .map(item => ({
        label: item.class || item.label || item.name || "Unknown",
        confidence: Number(item.confidence || 0)
      }))
      .sort((a, b) => b.confidence - a.confidence)[0] || null;
  }

  if (result.predictions && typeof result.predictions === "object") {
    return Object.entries(result.predictions)
      .map(([label, value]) => ({
        label,
        confidence: Number(value.confidence || value || 0)
      }))
      .sort((a, b) => b.confidence - a.confidence)[0] || null;
  }

  if (Array.isArray(result.predicted_classes) && result.predicted_classes.length) {
    return { label: result.predicted_classes[0], confidence: 0 };
  }

  return null;
}

async function getRoboflowPrediction(image) {
  const status = getRoboflowStatus();
  if (!status.configured || !image) return null;

  const task = process.env.ROBOFLOW_TASK || "classification";
  const modelId = process.env.ROBOFLOW_MODEL_ID;
  let url;
  let modelLabel = modelId;

  if (process.env.ROBOFLOW_ENDPOINT && process.env.ROBOFLOW_ENDPOINT.includes("roboflow.com")) {
    url = new URL(process.env.ROBOFLOW_ENDPOINT);
    if (!url.searchParams.get("api_key")) {
      url.searchParams.set("api_key", process.env.ROBOFLOW_API_KEY);
    }
    modelLabel = url.pathname.replace(/^\/+/, "");
  } else {
    const [projectSlug, version] = modelId.split("/");
    if (!projectSlug || !version) {
      throw new Error("ROBOFLOW_MODEL_ID must look like project-slug/version, for example tomato-disease/3.");
    }
    url = new URL(`${roboflowBaseUrl(task)}/${projectSlug}/${version}`);
    url.searchParams.set("api_key", process.env.ROBOFLOW_API_KEY);
  }

  if (process.env.ROBOFLOW_CONFIDENCE) url.searchParams.set("confidence", process.env.ROBOFLOW_CONFIDENCE);
  if (process.env.ROBOFLOW_OVERLAP) url.searchParams.set("overlap", process.env.ROBOFLOW_OVERLAP);

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: image.data
  });

  const text = await response.text();
  let result;
  try {
    result = JSON.parse(text);
  } catch {
    result = { raw: text };
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error(`Roboflow access denied. Check ROBOFLOW_API_KEY, ROBOFLOW_MODEL_ID=${modelId}, and ROBOFLOW_TASK=${task}. The key must have access to that trained model/version.`);
    }
    throw new Error(`Roboflow request failed: ${text}`);
  }

  const top = topRoboflowPrediction(result);
  return {
    source: "roboflow",
    status: { ...status, modelId: modelLabel },
    raw: result,
    diseaseName: top?.label || "No confident disease detected",
    confidencePercentage: Math.round((top?.confidence || 0) * 100)
  };
}

function summarizeWeather(weather) {
  if (!weather?.current) return "Weather not available.";
  const current = weather.current;
  return [
    `Location: ${weather.location || "not provided"}`,
    `Temperature: ${current.temperature_2m ?? "not provided"} C`,
    `Humidity: ${current.relative_humidity_2m ?? "not provided"}%`,
    `Rain now: ${current.precipitation ?? "not provided"} mm`,
    `Wind: ${current.wind_speed_10m ?? "not provided"} km/h`
  ].join("; ");
}

function cropReportJsonInstructions() {
  return `Return one complete valid JSON object only. Do not use markdown, comments, or text outside JSON. Use these exact keys:
${CROP_ANALYSIS_KEYS.join(", ")}.

Field rules:
- detectedIssues, symptoms, preventionMethods, recommendedCrops, limitations, urgentWarnings, and nextSteps must be arrays.
- confidencePercentage must be a number from 0 to 100.
- recommendedTreatment must include immediate non-chemical steps and when to seek expert confirmation.
- reasoning must explain the visible image clues in 2 to 4 sentences.
- localizedSummary must be a clear 3 to 5 sentence farmer-friendly summary.
- If confidencePercentage is below 80, explain exactly what extra photo/detail would improve diagnosis.`;
}

function buildCropPrompt(input) {
  const outputLanguage = languageName(input.language);
  return `You are an agricultural crop disease prediction assistant for Indian farmers. Use the uploaded crop image as the primary signal, then use field and weather context only to refine the advice.

Important safety rules:
- Do not claim certainty from an image alone.
- Clearly say when expert agricultural officer, soil lab, or plant pathologist advice is required.
- For pesticide, disease, nutrient deficiency, or severe crop loss situations, include a warning to verify locally before applying chemicals.
- Keep recommendations practical and location-aware.
- If the image is unclear or not a crop/plant image, say so and lower confidence.
- Give enough detail for a student submission/demo, but avoid unnecessary long paragraphs.
- Reply in ${outputLanguage}. Field keys must remain in English.

${cropReportJsonInstructions()}

Field data:
- Location: ${input.location || "not provided"}
- Crop: ${input.cropName || "not provided"}
- Soil type: ${input.soilType || "not provided"}
- Soil-based crop suggestions: ${input.soilRecommendedCrops || "not provided"}
- Soil recommendation note: ${input.soilRecommendationNote || "not provided"}
- Soil pH: ${input.ph || "not provided"}
- Nitrogen: ${input.nitrogen || "not provided"}
- Phosphorus: ${input.phosphorus || "not provided"}
- Potassium: ${input.potassium || "not provided"}
- Temperature: ${input.temperature || "not provided"}
- Humidity: ${input.humidity || "not provided"}
- Rainfall: ${input.rainfall || "not provided"}
- Season: ${input.season || "not provided"}
- Farm size: ${input.farmSize || "not provided"}
- Farmer question: ${input.advisoryQuestion || "not provided"}
- Weather context: ${summarizeWeather(input.weather)}`;
}

async function generateGeminiContent(apiKey, parts) {
  const preferredModel = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const modelCandidates = [
    preferredModel,
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash"
  ].filter((model, index, models) => model && models.indexOf(model) === index);

  const errors = [];
  let sawQuotaError = false;
  let quotaModel = "";
  for (const model of modelCandidates) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.25,
          topP: 0.85,
          maxOutputTokens: 4096,
          responseMimeType: "application/json"
        }
      })
    });

    if (response.ok) {
      const data = await response.json();
      return {
        model,
        text: data.candidates?.[0]?.content?.parts?.[0]?.text || "{}"
      };
    }

    const message = await response.text();
    errors.push(`${model}: ${message}`);
    if (response.status === 429) {
      sawQuotaError = true;
      quotaModel ||= model;
      continue;
    }
    if ([404, 503, 500, 502, 504].includes(response.status)) continue;
    break;
  }

  if (sawQuotaError && errors.length === modelCandidates.length) {
    const error = new Error("Google AI Studio quota exceeded. Check your Gemini API quota, billing, or try again later.");
    error.statusCode = 429;
    error.model = quotaModel;
    error.raw = errors.join(" | ");
    throw error;
  }

  throw new Error(`Google AI Studio request failed. Tried models: ${modelCandidates.join(", ")}. ${errors.join(" | ")}`);
}

function parseAiJson(text) {
  const cleaned = String(text || "")
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("AI returned an incomplete report. Please try again with the same image.");
  }
}

function asStringArray(value, fallback) {
  if (Array.isArray(value)) return value.map(item => String(item || "").trim()).filter(Boolean);
  if (typeof value === "string") {
    const items = value.split(/\n|;|\.\s+/).map(item => item.replace(/^[-*\d.)\s]+/, "").trim()).filter(Boolean);
    if (items.length) return items;
  }
  return fallback;
}

function normalizeCropAnalysis(analysis, input) {
  const report = analysis && typeof analysis === "object" && !Array.isArray(analysis) ? { ...analysis } : {};
  const confidence = Number(report.confidencePercentage);
  report.confidencePercentage = Number.isFinite(confidence) ? Math.max(0, Math.min(100, Math.round(confidence))) : 45;
  report.diseaseName = String(report.diseaseName || "Uncertain crop condition");
  report.cropHealthStatus = String(report.cropHealthStatus || "Needs local verification");
  report.detectedIssues = asStringArray(report.detectedIssues, [report.diseaseName, "Image-based diagnosis needs field confirmation"]);
  report.symptoms = asStringArray(report.symptoms, ["Check leaves, stem, and fruit for spots, yellowing, wilting, or pest damage"]);
  report.recommendedTreatment = String(report.recommendedTreatment || "Isolate severely affected plant parts if practical, avoid immediate chemical treatment, and confirm with a local agricultural expert before pesticide use.");
  report.preventionMethods = asStringArray(report.preventionMethods, ["Avoid excess watering", "Improve airflow around plants", "Remove crop debris after expert confirmation"]);
  report.recommendedCrops = asStringArray(report.recommendedCrops, []);
  report.reasoning = String(report.reasoning || "The model response was normalized because some report fields were missing. Use the image result only as screening guidance and verify symptoms in the field.");
  report.confidence = String(report.confidence || (report.confidencePercentage >= 80 ? "High image-model confidence, still requiring field verification." : "Low to moderate confidence; upload a clearer close-up and verify locally."));
  report.limitations = asStringArray(report.limitations, ["Image-only diagnosis", "No lab test", "No local field inspection"]);
  report.weatherGuidance = String(report.weatherGuidance || summarizeWeather(input.weather));
  report.irrigationTiming = String(report.irrigationTiming || "Irrigate based on soil moisture and rainfall forecast; avoid wetting leaves when fungal disease is suspected.");
  report.fertilizerAdvice = String(report.fertilizerAdvice || "Base fertilizer decisions on soil test results and local agronomist guidance.");
  report.pestDiseaseRisks = String(report.pestDiseaseRisks || "Scout nearby plants for spreading symptoms and pest activity.");
  report.urgentWarnings = asStringArray(report.urgentWarnings, ["Consult a local agricultural expert before applying pesticides or major treatments."]);
  report.expertAdviceRequired = String(report.expertAdviceRequired || "Required before chemical treatment, severe crop loss, unknown spots, wilting, or rapidly spreading symptoms.");
  report.nextSteps = asStringArray(report.nextSteps, ["Take a clear close-up photo of affected and healthy leaves", "Note crop age and symptom spread", "Consult a local agriculture officer before chemicals"]);
  report.localizedSummary = String(report.localizedSummary || `${report.diseaseName}. Confidence is ${report.confidencePercentage}%. Verify this result locally before treatment.`);
  return report;
}

function buildRetryCropPrompt(input, failedText) {
  const outputLanguage = languageName(input.language);
  const preview = String(failedText || "").slice(0, 1200);
  return `The previous crop diagnosis response was invalid or incomplete JSON, so generate the report again from the same uploaded image and field context.

Reply in ${outputLanguage}. Field keys must remain in English.
${cropReportJsonInstructions()}

Previous invalid response excerpt:
${preview || "not available"}

Field data:
- Location: ${input.location || "not provided"}
- Crop: ${input.cropName || "not provided"}
- Soil type: ${input.soilType || "not provided"}
- Soil pH: ${input.ph || "not provided"}
- Nitrogen: ${input.nitrogen || "not provided"}
- Phosphorus: ${input.phosphorus || "not provided"}
- Potassium: ${input.potassium || "not provided"}
- Weather context: ${summarizeWeather(input.weather)}
- Farmer question: ${input.advisoryQuestion || "not provided"}`;
}

function quotaFallbackAnalysis(input, image) {
  return {
    detectedIssues: image ? ["Image uploaded, but Google AI Studio quota is exhausted."] : ["AI analysis unavailable because quota is exhausted."],
    diseaseName: "AI quota exhausted",
    confidencePercentage: 25,
    cropHealthStatus: "Needs AI quota or expert diagnosis",
    symptoms: ["Image was accepted by the app", "Disease cannot be identified until AI quota is available"],
    recommendedTreatment: "Do not apply chemical treatment from this fallback. Wait for AI analysis or consult a local agricultural expert.",
    preventionMethods: ["Keep field clean", "Avoid excess water", "Remove severely infected plant parts only after local expert confirmation", "Monitor crop daily"],
    recommendedCrops: [],
    reasoning: "The Google AI Studio API returned a quota exceeded response, so the app cannot inspect the image right now.",
    confidence: "Very low because no AI vision analysis was completed.",
    limitations: ["Google AI Studio quota exceeded", "No image diagnosis performed", "No field inspection", "No lab confirmation"],
    weatherGuidance: summarizeWeather(input.weather),
    irrigationTiming: "Use local soil moisture and rainfall forecast before irrigation.",
    fertilizerAdvice: "Use soil test results before fertilizer decisions.",
    pestDiseaseRisks: "If symptoms are spreading quickly, contact a local agriculture officer or plant pathologist.",
    urgentWarnings: ["AI analysis has limitations. Please consult a local agricultural expert before applying major treatments."],
    expertAdviceRequired: "Required now because AI quota prevented disease diagnosis.",
    nextSteps: ["Check quota at Google AI Studio", "Enable billing or use a key/project with available quota", "Restart the app after updating the key if needed", "Consult a local expert for urgent crop damage"],
    localizedSummary: "Google AI Studio quota is exhausted. The image was uploaded, but disease detection could not run."
  };
}

function roboflowSetupFallback(input, status) {
  return {
    detectedIssues: ["Roboflow is not fully configured, so image detection did not run."],
    diseaseName: "Roboflow setup required",
    confidencePercentage: 0,
    cropHealthStatus: "Waiting for Roboflow configuration",
    symptoms: ["Image uploaded", "No model prediction was made"],
    recommendedTreatment: "Do not apply treatment until a real model prediction or expert diagnosis is available.",
    preventionMethods: ["Keep monitoring the crop", "Take a clear close-up image", "Avoid chemical action until diagnosis is confirmed"],
    recommendedCrops: [],
    reasoning: "Crop Doctor is configured to use Roboflow for image detection, but the backend is missing a real API key or model ID.",
    confidence: "No confidence because no Roboflow inference was completed.",
    limitations: ["Missing or placeholder ROBOFLOW_API_KEY", "Missing or placeholder ROBOFLOW_MODEL_ID", "No image model result"],
    weatherGuidance: summarizeWeather(input.weather),
    irrigationTiming: "Use weather and soil moisture only until disease detection is configured.",
    fertilizerAdvice: "Avoid fertilizer changes unless deficiency is confirmed.",
    pestDiseaseRisks: "If symptoms are spreading quickly, consult a local agricultural expert.",
    urgentWarnings: ["AI image detection did not run. Please configure Roboflow or consult an expert."],
    expertAdviceRequired: "Required for disease confirmation until Roboflow is configured.",
    nextSteps: [
      "Open C:\\crop2\\.env",
      "Set ROBOFLOW_API_KEY to your real Roboflow key",
      "Either set ROBOFLOW_ENDPOINT to the full Roboflow Deploy API URL, or set ROBOFLOW_MODEL_ID to project/version",
      "Example endpoint: https://classify.roboflow.com/tomato-leaf-disease/3",
      "Set ROBOFLOW_TASK to classification or detection",
      "Restart npm start"
    ],
    localizedSummary: `Roboflow status: apiKey=${status.hasApiKey ? "ok" : "missing"}, modelId=${status.hasModelId ? status.modelId : "missing"}, task=${status.task}.`,
    roboflowStatus: status
  };
}

function roboflowAnalysis(input, roboflow, image) {
  const confidence = roboflow.confidencePercentage || 0;
  return {
    detectedIssues: roboflow.diseaseName === "No confident disease detected"
      ? ["Roboflow did not return a strong disease class."]
      : [`Roboflow predicted: ${roboflow.diseaseName}`],
    diseaseName: roboflow.diseaseName,
    confidencePercentage: confidence,
    cropHealthStatus: confidence >= 70 ? "Disease prediction available" : "Prediction uncertain",
    symptoms: ["Roboflow model result is based on the uploaded image only.", "Check visible leaf, stem, fruit, or spot symptoms manually."],
    recommendedTreatment: "Use this as a screening result only. Confirm disease locally before pesticide or chemical treatment.",
    preventionMethods: ["Remove affected leaves only if advised locally", "Avoid overhead irrigation when fungal disease is suspected", "Improve spacing and airflow", "Monitor nearby plants"],
    recommendedCrops: [],
    reasoning: `Roboflow returned an image model prediction from ${roboflow.status.modelId}.`,
    confidence: confidence >= 70 ? "Moderate to high image-model confidence." : "Low or uncertain image-model confidence.",
    limitations: ["Depends on your Roboflow model training quality", "Image angle and lighting affect accuracy", "No lab test", "No local field inspection"],
    weatherGuidance: summarizeWeather(input.weather),
    irrigationTiming: "Use current weather and soil moisture. Avoid unnecessary wet leaves if fungal symptoms are suspected.",
    fertilizerAdvice: "Do not use fertilizer as disease treatment unless deficiency is confirmed.",
    pestDiseaseRisks: "Scout nearby plants and compare symptoms before taking action.",
    urgentWarnings: confidence < 60
      ? ["Confidence is low. Consult a local agricultural expert before treatment."]
      : ["Consult a local expert before applying major chemical treatments."],
    expertAdviceRequired: "Required for pesticide selection, severe spread, wilting, unknown disease, or crop-loss risk.",
    nextSteps: ["Take a clearer close-up photo if confidence is low", "Compare symptoms in the field", "Ask a local agriculture officer before chemicals"],
    localizedSummary: `Roboflow predicted ${roboflow.diseaseName} with ${confidence}% confidence.`,
    roboflowRaw: roboflow.raw
  };
}

async function getCropPrediction(input, userId = "anonymous") {
  const apiKey = process.env.GOOGLE_AI_STUDIO_API_KEY || process.env.GEMINI_API_KEY;
  const aiStatus = getAiKeyStatus();
  const image = normalizeImagePayload(input.image);
  const roboflowStatus = getRoboflowStatus();
  const cacheKey = cacheKeyForCropPrediction(input, image);
  const cached = getCachedCropPrediction(cacheKey);
  if (cached) return cached;

  if (!apiKey && roboflowStatus.configured && image) {
    const roboflow = await getRoboflowPrediction(image);
    const payload = {
      source: "roboflow",
      model: roboflow.status.modelId,
      aiStatus,
      roboflowStatus,
      analysis: roboflowAnalysis(input, roboflow, image)
    };
    setCachedCropPrediction(cacheKey, payload);
    return payload;
  }

  if (!apiKey) {
    return {
      source: "local-fallback",
      aiStatus,
      roboflowStatus,
      analysis: {
        detectedIssues: image ? ["Image received, but AI image detection needs GOOGLE_AI_STUDIO_API_KEY."] : ["No image analysis available without an API key."],
        diseaseName: image ? "AI image analysis unavailable" : "Not analyzed",
        confidencePercentage: 35,
        cropHealthStatus: "Needs AI key for full diagnosis",
        symptoms: ["Upload accepted", "No visual diagnosis available in fallback mode"],
        recommendedTreatment: "Avoid chemical treatment until diagnosis is verified by AI and a local expert.",
        preventionMethods: ["Keep field clean", "Avoid overwatering", "Inspect leaves weekly"],
        recommendedCrops: ["Rice", "Maize", "Groundnut"],
        reasoning: "This fallback uses general crop suitability only. It does not inspect images or diagnose disease.",
        confidence: "Low until GOOGLE_AI_STUDIO_API_KEY is configured and exact field/weather data is provided.",
        limitations: ["No AI vision analysis", "No lab soil test", "No local pest inspection"],
        weatherGuidance: summarizeWeather(input.weather),
        irrigationTiming: "Use rainfall and soil moisture readings before scheduling irrigation.",
        fertilizerAdvice: "Base fertilizer on a soil test instead of blanket application.",
        pestDiseaseRisks: "Monitor weekly for leaf spot, stem borer, and fungal symptoms after rain.",
        urgentWarnings: ["Do not apply pesticide only from this app result. Confirm with a local expert for disease or pest cases."],
        expertAdviceRequired: "Required for disease confirmation, pesticide choice, severe yellowing, wilting, unknown spots, or crop loss.",
        nextSteps: ["Add GOOGLE_AI_STUDIO_API_KEY to C:\\crop2\\.env", "Optionally set GEMINI_MODEL=gemini-2.0-flash", "Restart npm start", "Upload a clear leaf/stem/fruit image"],
        localizedSummary: "Set GOOGLE_AI_STUDIO_API_KEY to enable image-based crop disease detection."
      }
    };
  }

  checkAiUsageLimit(userId);
  const parts = [{ text: buildCropPrompt(input) }];
  if (image) {
    parts.push({
      inline_data: {
        mime_type: image.mimeType,
        data: image.data
      }
    });
  }
  let generated;
  try {
    generated = await generateGeminiContent(apiKey, parts);
  } catch (error) {
    if (error.statusCode === 429) {
      return {
        source: "quota-fallback",
        model: error.model,
        aiStatus: { ...aiStatus, quotaExceeded: true },
        roboflowStatus,
        analysis: quotaFallbackAnalysis(input, image)
      };
    }
    throw error;
  }
  let analysis;
  try {
    analysis = normalizeCropAnalysis(parseAiJson(generated.text), input);
  } catch (error) {
    const retryParts = [{ text: buildRetryCropPrompt(input, generated.text) }];
    if (image) {
      retryParts.push({
        inline_data: {
          mime_type: image.mimeType,
          data: image.data
        }
      });
    }
    try {
      const retry = await generateGeminiContent(apiKey, retryParts);
      analysis = normalizeCropAnalysis(parseAiJson(retry.text), input);
      generated = retry;
    } catch {
      analysis = normalizeCropAnalysis({
        diseaseName: "AI report could not be completed",
        confidencePercentage: 30,
        cropHealthStatus: "Needs expert diagnosis",
        detectedIssues: ["The AI response was incomplete after retry", "The uploaded image still needs local review"],
        reasoning: "Google AI Studio responded, but the report was not valid JSON after a retry. The app is showing a conservative safety report instead of blocking the diagnosis screen.",
        limitations: ["Incomplete AI response", "No reliable disease classification", "No local field inspection"],
        localizedSummary: "The AI could not produce a complete structured diagnosis from this image. Please upload a clearer close-up or consult a local agricultural expert before treatment."
      }, input);
    }
  }
  const payload = { source: "google-ai-studio", model: generated.model, aiStatus, roboflowStatus, analysis };
  setCachedCropPrediction(cacheKey, payload);
  return payload;
}

function buildChatPrompt(input) {
  const outputLanguage = languageName(input.language);
  return `You are a friendly AI farming assistant for Indian farmers. Answer the farmer's question with practical crop, pest, fertilizer, watering, and seasonal guidance.

Important safety rules:
- Reply in ${outputLanguage}. Field keys must remain in English.
- Include reasoning, confidence, limitations, and visible warnings where needed.
- For pesticide, severe disease, unknown chemical use, poisoning, or large crop loss, tell the farmer to consult a local agricultural expert before action.
- Use the weather context and location when available.

Return concise JSON with these exact keys:
answer, reasoning, confidencePercentage, limitations, weatherAwareAdvice, expertWarning, nextSteps.

Context:
- Location: ${input.location || "not provided"}
- Crop: ${input.cropName || "not provided"}
- Language: ${outputLanguage}
- Weather context: ${summarizeWeather(input.weather)}
- Farmer question: ${input.message || "not provided"}`;
}

async function getAdvisoryChat(input) {
  const apiKey = process.env.GOOGLE_AI_STUDIO_API_KEY || process.env.GEMINI_API_KEY;
  const aiStatus = getAiKeyStatus();
  if (!apiKey) {
    return {
      source: "local-fallback",
      aiStatus,
      reply: {
        answer: "Set GOOGLE_AI_STUDIO_API_KEY to enable full AI chat responses. Share crop, location, symptoms, soil, and recent weather for better advice.",
        reasoning: "The fallback cannot call Google AI Studio, so it gives only general safety guidance.",
        confidencePercentage: 30,
        limitations: ["No AI model response", "No image diagnosis", "No local field inspection"],
        weatherAwareAdvice: summarizeWeather(input.weather),
        expertWarning: "Consult a local agricultural expert before applying pesticides or major treatments.",
        nextSteps: ["Add API key", "Ask a detailed crop question", "Include location and weather"]
      }
    };
  }

  let generated;
  try {
    generated = await generateGeminiContent(apiKey, [{ text: buildChatPrompt(input) }]);
  } catch (error) {
    if (error.statusCode === 429) {
      return {
        source: "quota-fallback",
        model: error.model,
        aiStatus: { ...aiStatus, quotaExceeded: true },
        reply: {
          answer: "Google AI Studio quota is exhausted, so I cannot generate a full AI response right now.",
          reasoning: "The API returned a quota exceeded response before analysis could run.",
          confidencePercentage: 20,
          limitations: ["Quota exceeded", "No AI reasoning completed", "No local field inspection"],
          weatherAwareAdvice: summarizeWeather(input.weather),
          expertWarning: "For disease, pesticide, or urgent crop damage, consult a local agricultural expert.",
          nextSteps: ["Check Gemini API quota", "Enable billing or use another project/key with quota", "Try again later"]
        }
      };
    }
    throw error;
  }
  let reply;
  try {
    reply = parseAiJson(generated.text);
  } catch {
    reply = { answer: generated.text };
  }
  return { source: "google-ai-studio", model: generated.model, aiStatus, reply };
}

async function handleApi(req, res, url) {
  try {
    if (req.method === "POST" && url.pathname === "/api/register") {
      const body = await parseBody(req);
      const username = String(body.username || "").trim().toLowerCase();
      const password = String(body.password || "");
      if (!username || password.length < 6) {
        return json(res, 400, { error: "Username is required and password must be at least 6 characters." });
      }
      const users = await readUsers();
      if (users.some(user => user.username === username)) {
        return json(res, 409, { error: "Username already exists." });
      }
      const user = {
        id: crypto.randomUUID(),
        username,
        fullName: String(body.fullName || username).trim(),
        location: String(body.location || "Hyderabad").trim(),
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString()
      };
      users.push(user);
      await writeUsers(users);
      const token = createSession(user.id);
      return json(res, 201, { token, user: publicUser(user) });
    }

    if (req.method === "POST" && url.pathname === "/api/login") {
      const body = await parseBody(req);
      const username = String(body.username || "").trim().toLowerCase();
      const users = await readUsers();
      const user = users.find(item => item.username === username);
      if (!user || !verifyPassword(String(body.password || ""), user.passwordHash)) {
        return json(res, 401, { error: "Invalid username or password." });
      }
      const token = createSession(user.id);
      return json(res, 200, { token, user: publicUser(user) });
    }

    if (req.method === "GET" && url.pathname === "/api/profile") {
      const user = await getAuthedUser(req);
      if (!user) return json(res, 401, { error: "Login required." });
      return json(res, 200, { user: publicUser(user) });
    }

    if (req.method === "GET" && url.pathname === "/api/weather") {
      const weather = await getWeather(url.searchParams);
      return json(res, 200, weather);
    }

    if (req.method === "GET" && url.pathname === "/api/ai-status") {
      return json(res, 200, { google: getAiKeyStatus(), roboflow: getRoboflowStatus() });
    }

    if (req.method === "POST" && url.pathname === "/api/crop-prediction") {
      const user = await getAuthedUser(req);
      if (!user) return json(res, 401, { error: "Login required." });
      const body = await parseBody(req);
      if (!body.weather && body.location) {
        try {
          body.weather = await getWeather(new URLSearchParams({ location: body.location }));
        } catch {
          body.weather = null;
        }
      }
      const prediction = await getCropPrediction(body, user.id);
      return json(res, 200, prediction);
    }

    if (req.method === "POST" && url.pathname === "/api/advisory-chat") {
      const user = await getAuthedUser(req);
      if (!user) return json(res, 401, { error: "Login required." });
      const body = await parseBody(req);
      if (!body.weather && body.location) {
        try {
          body.weather = await getWeather(new URLSearchParams({ location: body.location }));
        } catch {
          body.weather = null;
        }
      }
      const reply = await getAdvisoryChat(body);
      return json(res, 200, reply);
    }

    return json(res, 404, { error: "API route not found." });
  } catch (error) {
    return json(res, error.statusCode || 500, { error: error.message || "Server error." });
  }
}

async function serveStatic(req, res, url) {
  const pathname = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
  const filePath = path.normalize(path.join(PUBLIC_DIR, pathname));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }
  try {
    const data = await fs.readFile(filePath);
    const type = mimeTypes[path.extname(filePath)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    res.end(data);
  } catch {
    const index = await fs.readFile(path.join(PUBLIC_DIR, "index.html"));
    res.writeHead(200, { "Content-Type": mimeTypes[".html"] });
    res.end(index);
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith("/api/")) {
    await handleApi(req, res, url);
  } else {
    await serveStatic(req, res, url);
  }
});

ensureStorage()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Crop Weather AI app running at http://localhost:${PORT}`);
    });
  })
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
