const STORAGE_KEYS = {
  token: "token",
  user: "user",
  language: "agricast-language",
  theme: "agricast-theme",
  history: "agricast-history"
};

const state = {
  token: localStorage.getItem(STORAGE_KEYS.token) || "",
  user: JSON.parse(localStorage.getItem(STORAGE_KEYS.user) || "null"),
  language: localStorage.getItem(STORAGE_KEYS.language) || "en",
  theme: localStorage.getItem(STORAGE_KEYS.theme) || "light",
  weather: null,
  history: JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || "[]")
};

const translations = {
  en: {
    brand: "AgriCast Doctor",
    tagline: "AI crop care dashboard",
    navHome: "Dashboard",
    navDoctor: "Crop Doctor",
    navChat: "AI Assistant",
    navWeather: "Weather",
    navHistory: "History",
    navProfile: "Profile",
    language: "Language",
    theme: "Dark mode",
    logout: "Logout",
    authEyebrow: "AI agriculture assistant",
    authTitle: "Diagnose crops, check weather, and plan farm care with confidence.",
    authCopy: "A simple crop doctor for farmers with image analysis, local weather intelligence, advisory chat, and saved reports.",
    metricHelp: "Help",
    metricLang: "Languages",
    metricScan: "Crop Scan",
    login: "Login",
    register: "Register",
    username: "Username",
    password: "Password",
    fullName: "Full name",
    defaultLocation: "Default location",
    createAccount: "Create Account",
    dashboard: "Dashboard",
    welcomeBack: "Welcome back",
    welcomeCopy: "Upload a crop image, ask the assistant, and review weather-aware guidance before taking action.",
    startScan: "Start crop scan",
    uploadCropImage: "Upload Crop Image",
    uploadHint: "Camera or gallery",
    chatAssistant: "AI Crop Chat Assistant",
    chatHint: "Ask in local language",
    weather: "Weather",
    weatherHint: "Rain, heat, wind alerts",
    recentHistory: "Recent Analysis History",
    historyHint: "Saved reports",
    liveWeather: "Live weather",
    viewAll: "View all",
    cropHealth: "Crop health status",
    healthEmpty: "Run an image scan to see disease confidence and care warnings.",
    savedReports: "Saved reports",
    imageDetection: "Image-based disease detection",
    scanCrop: "Scan crop health",
    expertWarningLong: "AI analysis has limitations. Please consult a local agricultural expert before applying major treatments.",
    responseLanguage: "Response language",
    optionalDetails: "Optional details for better accuracy",
    cropName: "Crop name",
    location: "Location",
    soilType: "Soil type",
    season: "Season",
    rainfall: "Rainfall mm",
    temperature: "Temp C",
    humidity: "Humidity %",
    farmSize: "Farm size",
    cameraGallery: "Upload from camera or gallery",
    imageTypes: "JPG, PNG, WEBP up to 8 MB, optimized before AI",
    farmerQuestion: "Farmer question",
    analyzeCrop: "Analyze crop",
    aiRecommendation: "AI recommendation",
    diagnosisReport: "Diagnosis report",
    expertNote: "AI predictions may not always be accurate. Verify serious symptoms and chemical treatments locally.",
    submitScan: "Submit field details, question, or image to generate advice.",
    assistant: "Assistant",
    askQuestion: "Ask a farming question",
    yourQuestion: "Your question",
    sendQuestion: "Send question",
    weatherLocation: "Weather location",
    updateWeather: "Update Weather",
    useMyLocation: "Use my location",
    history: "History",
    scanHistory: "Scan history and saved reports",
    clearHistory: "Clear history",
    profile: "Profile",
    farmerProfile: "Farmer profile"
  },
  te: {
    brand: "అగ్రికాస్ట్ డాక్టర్",
    tagline: "AI పంట సంరక్షణ డ్యాష్‌బోర్డ్",
    navHome: "డ్యాష్‌బోర్డ్",
    navDoctor: "పంట డాక్టర్",
    navChat: "AI సహాయకుడు",
    navWeather: "వాతావరణం",
    navHistory: "చరిత్ర",
    navProfile: "ప్రొఫైల్",
    language: "భాష",
    theme: "డార్క్ మోడ్",
    logout: "లాగౌట్",
    authEyebrow: "AI వ్యవసాయ సహాయకుడు",
    authTitle: "పంటను పరీక్షించండి, వాతావరణం చూడండి, సరైన సంరక్షణ ప్లాన్ చేయండి.",
    authCopy: "చిత్ర విశ్లేషణ, స్థానిక వాతావరణం, సలహా చాట్, సేవ్ చేసిన రిపోర్టులతో రైతులకు సులభమైన పంట డాక్టర్.",
    metricHelp: "సహాయం",
    metricLang: "భాషలు",
    metricScan: "పంట స్కాన్",
    login: "లాగిన్",
    register: "నమోదు",
    username: "వాడుకరి పేరు",
    password: "పాస్‌వర్డ్",
    fullName: "పూర్తి పేరు",
    defaultLocation: "డిఫాల్ట్ స్థలం",
    createAccount: "ఖాతా సృష్టించండి",
    dashboard: "డ్యాష్‌బోర్డ్",
    welcomeBack: "తిరిగి స్వాగతం",
    welcomeCopy: "చర్యకు ముందు పంట చిత్రం అప్‌లోడ్ చేసి, సహాయకుడిని అడిగి, వాతావరణ సలహాను చూడండి.",
    startScan: "పంట స్కాన్ ప్రారంభించండి",
    uploadCropImage: "పంట చిత్రం అప్‌లోడ్",
    uploadHint: "కెమెరా లేదా గ్యాలరీ",
    chatAssistant: "AI పంట సహాయకుడు",
    chatHint: "స్థానిక భాషలో అడగండి",
    weather: "వాతావరణం",
    weatherHint: "వర్షం, వేడి, గాలి హెచ్చరికలు",
    recentHistory: "ఇటీవలి విశ్లేషణ",
    historyHint: "సేవ్ చేసిన రిపోర్టులు",
    liveWeather: "ప్రత్యక్ష వాతావరణం",
    viewAll: "అన్నీ చూడండి",
    cropHealth: "పంట ఆరోగ్య స్థితి",
    healthEmpty: "వ్యాధి నమ్మకం మరియు హెచ్చరికలు చూడడానికి చిత్రం స్కాన్ చేయండి.",
    savedReports: "సేవ్ చేసిన రిపోర్టులు",
    imageDetection: "చిత్ర ఆధారిత వ్యాధి గుర్తింపు",
    scanCrop: "పంట ఆరోగ్యం స్కాన్",
    expertWarningLong: "AI విశ్లేషణకు పరిమితులు ఉన్నాయి. పెద్ద చికిత్సల ముందు స్థానిక వ్యవసాయ నిపుణుడిని సంప్రదించండి.",
    responseLanguage: "ప్రత్యుత్తర భాష",
    optionalDetails: "మరింత ఖచ్చితత్వం కోసం ఐచ్ఛిక వివరాలు",
    cropName: "పంట పేరు",
    location: "స్థలం",
    soilType: "మట్టి రకం",
    season: "సీజన్",
    rainfall: "వర్షపాతం mm",
    temperature: "ఉష్ణోగ్రత C",
    humidity: "తేమ %",
    farmSize: "పొలం పరిమాణం",
    cameraGallery: "కెమెరా లేదా గ్యాలరీ నుండి అప్‌లోడ్",
    imageTypes: "JPG, PNG, WEBP 4 MB వరకు",
    farmerQuestion: "రైతు ప్రశ్న",
    analyzeCrop: "పంటను విశ్లేషించండి",
    aiRecommendation: "AI సిఫార్సు",
    diagnosisReport: "నిర్ధారణ రిపోర్ట్",
    expertNote: "AI అంచనాలు ఎల్లప్పుడూ ఖచ్చితంగా ఉండవు. తీవ్రమైన లక్షణాలు మరియు రసాయన చికిత్సలను స్థానికంగా నిర్ధారించండి.",
    submitScan: "సలహా కోసం వివరాలు, ప్రశ్న లేదా చిత్రం సమర్పించండి.",
    assistant: "సహాయకుడు",
    askQuestion: "వ్యవసాయ ప్రశ్న అడగండి",
    yourQuestion: "మీ ప్రశ్న",
    sendQuestion: "ప్రశ్న పంపండి",
    weatherLocation: "వాతావరణ స్థలం",
    updateWeather: "వాతావరణం నవీకరించండి",
    useMyLocation: "నా స్థానం ఉపయోగించండి",
    history: "చరిత్ర",
    scanHistory: "స్కాన్ చరిత్ర మరియు రిపోర్టులు",
    clearHistory: "చరిత్ర తొలగించండి",
    profile: "ప్రొఫైల్",
    farmerProfile: "రైతు ప్రొఫైల్"
  },
  hi: {
    brand: "एग्रीकास्ट डॉक्टर",
    tagline: "AI फसल देखभाल डैशबोर्ड",
    navHome: "डैशबोर्ड",
    navDoctor: "फसल डॉक्टर",
    navChat: "AI सहायक",
    navWeather: "मौसम",
    navHistory: "इतिहास",
    navProfile: "प्रोफाइल",
    language: "भाषा",
    theme: "डार्क मोड",
    logout: "लॉगआउट",
    authEyebrow: "AI कृषि सहायक",
    authTitle: "फसल जांचें, मौसम देखें, और भरोसे के साथ देखभाल योजना बनाएं.",
    authCopy: "किसानों के लिए आसान फसल डॉक्टर, जिसमें इमेज विश्लेषण, स्थानीय मौसम, सलाह चैट और सेव रिपोर्ट हैं.",
    metricHelp: "मदद",
    metricLang: "भाषाएं",
    metricScan: "फसल स्कैन",
    login: "लॉगिन",
    register: "रजिस्टर",
    username: "यूजरनेम",
    password: "पासवर्ड",
    fullName: "पूरा नाम",
    defaultLocation: "डिफॉल्ट स्थान",
    createAccount: "खाता बनाएं",
    dashboard: "डैशबोर्ड",
    welcomeBack: "वापसी पर स्वागत है",
    welcomeCopy: "कार्रवाई से पहले फसल फोटो अपलोड करें, सहायक से पूछें, और मौसम आधारित सलाह देखें.",
    startScan: "फसल स्कैन शुरू करें",
    uploadCropImage: "फसल फोटो अपलोड",
    uploadHint: "कैमरा या गैलरी",
    chatAssistant: "AI फसल चैट सहायक",
    chatHint: "स्थानीय भाषा में पूछें",
    weather: "मौसम",
    weatherHint: "बारिश, गर्मी, हवा अलर्ट",
    recentHistory: "हाल की जांच",
    historyHint: "सेव रिपोर्ट",
    liveWeather: "लाइव मौसम",
    viewAll: "सभी देखें",
    cropHealth: "फसल स्वास्थ्य स्थिति",
    healthEmpty: "रोग विश्वास और चेतावनी देखने के लिए इमेज स्कैन करें.",
    savedReports: "सेव रिपोर्ट",
    imageDetection: "इमेज आधारित रोग पहचान",
    scanCrop: "फसल स्वास्थ्य स्कैन",
    expertWarningLong: "AI विश्लेषण की सीमाएं हैं. बड़े उपचार से पहले स्थानीय कृषि विशेषज्ञ से सलाह लें.",
    responseLanguage: "उत्तर भाषा",
    optionalDetails: "बेहतर सटीकता के लिए वैकल्पिक जानकारी",
    cropName: "फसल नाम",
    location: "स्थान",
    soilType: "मिट्टी प्रकार",
    season: "मौसम/सीजन",
    rainfall: "वर्षा mm",
    temperature: "तापमान C",
    humidity: "नमी %",
    farmSize: "खेत आकार",
    cameraGallery: "कैमरा या गैलरी से अपलोड",
    imageTypes: "JPG, PNG, WEBP 4 MB तक",
    farmerQuestion: "किसान प्रश्न",
    analyzeCrop: "फसल विश्लेषण करें",
    aiRecommendation: "AI सिफारिश",
    diagnosisReport: "निदान रिपोर्ट",
    expertNote: "AI भविष्यवाणी हमेशा सही नहीं हो सकती. गंभीर लक्षण और रासायनिक उपचार स्थानीय रूप से सत्यापित करें.",
    submitScan: "सलाह पाने के लिए विवरण, प्रश्न या फोटो जमा करें.",
    assistant: "सहायक",
    askQuestion: "खेती का प्रश्न पूछें",
    yourQuestion: "आपका प्रश्न",
    sendQuestion: "प्रश्न भेजें",
    weatherLocation: "मौसम स्थान",
    updateWeather: "मौसम अपडेट करें",
    useMyLocation: "मेरा स्थान उपयोग करें",
    history: "इतिहास",
    scanHistory: "स्कैन इतिहास और रिपोर्ट",
    clearHistory: "इतिहास साफ करें",
    profile: "प्रोफाइल",
    farmerProfile: "किसान प्रोफाइल"
  }
};

const pages = {
  home: document.getElementById("homePage"),
  doctor: document.getElementById("doctorPage"),
  chat: document.getElementById("chatPage"),
  weather: document.getElementById("weatherPage"),
  history: document.getElementById("historyPage"),
  profile: document.getElementById("profilePage")
};

const pageTitles = {
  home: "Dashboard",
  doctor: "Crop Doctor",
  chat: "AI Assistant",
  weather: "Weather Intelligence",
  history: "History",
  profile: "Profile"
};

const soilCropRecommendations = {
  Loamy: {
    crops: ["Tomato", "Maize", "Wheat", "Paddy", "Vegetables", "Pulses"],
    note: "Loamy soil holds moisture and nutrients well, so it supports many crops with balanced irrigation."
  },
  Clay: {
    crops: ["Paddy", "Sugarcane", "Cotton", "Soybean", "Wheat"],
    note: "Clay soil retains water; prefer crops that tolerate heavier moisture and avoid waterlogging-sensitive crops."
  },
  Sandy: {
    crops: ["Groundnut", "Watermelon", "Millets", "Carrot", "Onion", "Potato"],
    note: "Sandy soil drains quickly, so choose drought-tolerant or root crops and irrigate in smaller frequent doses."
  },
  "Black cotton": {
    crops: ["Cotton", "Soybean", "Sorghum", "Pigeon pea", "Chickpea", "Sunflower"],
    note: "Black cotton soil stores moisture and suits deep-rooted crops, but drainage matters during heavy rain."
  },
  "Red soil": {
    crops: ["Groundnut", "Millets", "Pulses", "Cotton", "Castor", "Mango"],
    note: "Red soil is often lower in nitrogen and organic matter, so compost and soil-test-based fertilizer help."
  }
};

function isMobileLayout() {
  return window.matchMedia("(max-width: 860px)").matches;
}

function setSidebarOpen(open) {
  if (isMobileLayout()) {
    document.body.classList.toggle("sidebar-open", open);
    document.body.classList.remove("sidebar-collapsed");
    document.getElementById("sidebarBackdrop").classList.toggle("hidden", !open);
  } else {
    document.body.classList.remove("sidebar-open");
    document.body.classList.toggle("sidebar-collapsed", !open);
    document.getElementById("sidebarBackdrop").classList.add("hidden");
  }
  document.getElementById("menuToggle").setAttribute("aria-expanded", String(open));
}

function t(key) {
  return translations[state.language]?.[key] || translations.en[key] || key;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 3800);
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
      ...(options.headers || {})
    }
  });
  const data = await response.json();
  if (response.status === 401) {
    clearAuth();
    throw new Error("Your login expired. Please login again, then upload the image.");
  }
  if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#039;");
}

function formToObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function saveAuth(payload) {
  state.token = payload.token;
  state.user = payload.user;
  localStorage.setItem(STORAGE_KEYS.token, state.token);
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(state.user));
  renderAuth();
}

function clearAuth() {
  state.token = "";
  state.user = null;
  localStorage.removeItem(STORAGE_KEYS.token);
  localStorage.removeItem(STORAGE_KEYS.user);
  renderAuth();
}

function applyTranslations() {
  document.querySelectorAll("[data-i18n]").forEach(element => {
    element.textContent = t(element.dataset.i18n);
  });
  document.documentElement.lang = state.language;
  document.getElementById("languageSelect").value = state.language;
  document.getElementById("doctorLanguage").value = state.language;
  document.getElementById("themeBtn").textContent = state.theme === "dark" ? "Light mode" : t("theme");
}

function applyTheme() {
  document.body.dataset.theme = state.theme;
  localStorage.setItem(STORAGE_KEYS.theme, state.theme);
  document.getElementById("themeBtn").textContent = state.theme === "dark" ? "Light mode" : t("theme");
}

function renderAuth() {
  const loggedIn = Boolean(state.token && state.user);
  document.getElementById("authView").classList.toggle("hidden", loggedIn);
  document.getElementById("dashboardView").classList.toggle("hidden", !loggedIn);
  document.getElementById("logoutBtn").classList.toggle("hidden", !loggedIn);
  document.getElementById("userBadge").textContent = loggedIn ? state.user.username : "";

  if (loggedIn) {
    document.getElementById("weatherLocation").value = state.user.location || "Hyderabad";
    document.querySelector("#cropForm [name='location']").value ||= state.user.location || "";
    document.querySelector("#chatForm [name='location']").value ||= state.user.location || "";
    document.getElementById("welcomeTitle").textContent = `${state.user.fullName || state.user.username}, ready for today's crop check?`;
    renderProfile();
    renderHistory();
    loadInitialWeather();
  }
}

function switchPage(pageName) {
  Object.entries(pages).forEach(([name, element]) => {
    element.classList.toggle("hidden", name !== pageName);
  });
  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.toggle("active", button.dataset.page === pageName);
  });
  document.getElementById("pageTitle").textContent = pageTitles[pageName];
  if (pageName === "profile") renderProfile();
  if (pageName === "history") renderHistory();
}

async function handleAuth(form, path) {
  try {
    const payload = await api(path, {
      method: "POST",
      body: JSON.stringify(formToObject(form))
    });
    saveAuth(payload);
    showToast("Welcome to AgriCast Doctor.");
  } catch (error) {
    showToast(error.message);
  }
}

function renderProfile() {
  if (!state.user) return;
  const details = document.getElementById("profileDetails");
  const rows = {
    "Full name": state.user.fullName,
    Username: state.user.username,
    Location: state.user.location,
    Language: state.language.toUpperCase(),
    "Joined on": new Date(state.user.createdAt).toLocaleString()
  };
  details.innerHTML = Object.entries(rows)
    .map(([label, value]) => `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value || "-")}</dd>`)
    .join("");
}

function weatherCodeText(code) {
  const map = {
    0: "Clear sky",
    1: "Mostly clear",
    2: "Partly cloudy",
    3: "Cloudy",
    45: "Fog",
    48: "Rime fog",
    51: "Light drizzle",
    53: "Drizzle",
    55: "Heavy drizzle",
    61: "Light rain",
    63: "Rain",
    65: "Heavy rain",
    80: "Rain showers",
    95: "Thunderstorm"
  };
  return map[code] || "Changing weather";
}

function renderWeatherAdvice(data) {
  if (!data?.current || !data?.daily) return "";
  const current = data.current;
  const rainChance = Math.max(...(data.daily.precipitation_probability_max || [0]));
  const heat = Number(current.temperature_2m) >= 34;
  const windy = Number(current.wind_speed_10m) >= 25;
  const items = [
    {
      title: "Irrigation timing",
      text: rainChance >= 60 ? "Delay irrigation if soil is already moist. Recheck after expected rain." : "Irrigate early morning or evening to reduce water loss."
    },
    {
      title: "Crop care warning",
      text: heat ? "High heat can stress crops. Check soil moisture and avoid spraying during hot afternoon hours." : "Weather is moderate. Continue regular scouting."
    },
    {
      title: "Spray caution",
      text: windy || rainChance >= 50 ? "Avoid pesticide or foliar spray during wind or likely rain." : "If treatment is needed, spray only after expert confirmation and label guidance."
    }
  ];
  return items.map(item => `
    <article class="advice-card">
      <b>${escapeHtml(item.title)}</b>
      <p>${escapeHtml(item.text)}</p>
    </article>
  `).join("");
}

function getSoilRecommendation(soilType) {
  return soilCropRecommendations[soilType] || null;
}

function renderSoilRecommendation() {
  const soilType = document.querySelector("#cropForm [name='soilType']").value || document.getElementById("quickSoilType").value;
  const box = document.getElementById("soilRecommendation");
  const recommendation = getSoilRecommendation(soilType);
  if (!recommendation) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }

  box.classList.remove("hidden");
  box.innerHTML = `
    <h3>Soil recommendations</h3>
    <div class="soil-crops">
      ${recommendation.crops.map(crop => `<span>${escapeHtml(crop)}</span>`).join("")}
    </div>
    <p>${escapeHtml(recommendation.note)}</p>
  `;
}

function syncSoilType(value, source) {
  const formSoil = document.querySelector("#cropForm [name='soilType']");
  const quickSoil = document.getElementById("quickSoilType");
  if (source !== "form") formSoil.value = value;
  if (source !== "quick") quickSoil.value = value;
  renderSoilRecommendation();
}

function renderWeather(data) {
  const current = data.current;
  const daily = data.daily;
  document.getElementById("weatherResult").innerHTML = `
    <article class="weather-card main-weather">
      <span class="eyebrow">${escapeHtml(data.location)}</span>
      <strong>${Math.round(current.temperature_2m)}${escapeHtml(data.units.temperature_2m)}</strong>
      <p>${escapeHtml(weatherCodeText(current.weather_code))}</p>
      <div class="metric-grid">
        <div class="metric">Humidity<br><b>${current.relative_humidity_2m}%</b></div>
        <div class="metric">Wind<br><b>${current.wind_speed_10m} km/h</b></div>
        <div class="metric">Rain now<br><b>${current.precipitation} mm</b></div>
        <div class="metric">Updated<br><b>${new Date(current.time).toLocaleTimeString()}</b></div>
      </div>
    </article>
    <div class="daily-grid">
      ${daily.time.map((date, index) => `
        <article class="day-card">
          <b>${new Date(date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</b>
          <p>${Math.round(daily.temperature_2m_min[index])} - ${Math.round(daily.temperature_2m_max[index])} C</p>
          <span>${daily.precipitation_probability_max[index]}% rain chance</span>
          <p>${daily.precipitation_sum[index]} mm expected</p>
        </article>
      `).join("")}
    </div>`;
  document.getElementById("weatherAdvice").innerHTML = renderWeatherAdvice(data);
  document.getElementById("homeWeatherSummary").innerHTML = `
    <div>
      <b>${Math.round(current.temperature_2m)} C</b>
      <span>${escapeHtml(data.location)}</span>
    </div>
    <p>${escapeHtml(weatherCodeText(current.weather_code))}. ${Math.max(...daily.precipitation_probability_max)}% max rain probability.</p>
  `;
}

function getBrowserPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Location access is not supported in this browser."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => resolve(position.coords),
      error => reject(new Error(error.message || "Location permission was denied.")),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 1000 * 60 * 15 }
    );
  });
}

async function loadWeather(useCurrentLocation = false) {
  const location = document.getElementById("weatherLocation").value.trim() || state.user?.location || "Hyderabad";
  document.getElementById("weatherResult").innerHTML = "<div class=\"skeleton large\"></div>";
  document.getElementById("homeWeatherSummary").innerHTML = "<div class=\"skeleton\"></div>";
  try {
    let path = `/api/weather?location=${encodeURIComponent(location)}`;
    if (useCurrentLocation) {
      const coords = await getBrowserPosition();
      path = `/api/weather?latitude=${encodeURIComponent(coords.latitude)}&longitude=${encodeURIComponent(coords.longitude)}&label=${encodeURIComponent("Current location")}`;
      document.getElementById("weatherLocation").value = "Current location";
    }
    const data = await api(path);
    state.weather = data;
    if (useCurrentLocation && data.location) {
      document.getElementById("weatherLocation").value = data.location;
    }
    renderWeather(data);
  } catch (error) {
    if (useCurrentLocation) {
      try {
        const data = await api(`/api/weather?location=${encodeURIComponent(location)}`);
        state.weather = data;
        renderWeather(data);
        showToast("Location permission unavailable, using saved location.");
        return;
      } catch {
        // Show the original location error below because it is more useful.
      }
    }
    const message = useCurrentLocation
      ? `Location weather is unavailable: ${error.message}. You can still type a location manually.`
      : `Weather is unavailable: ${error.message}`;
    document.getElementById("weatherResult").innerHTML = `<div class="friendly-error">${escapeHtml(message)}</div>`;
    document.getElementById("homeWeatherSummary").innerHTML = `<p>${escapeHtml(message)}</p>`;
  }
}

async function loadInitialWeather() {
  await loadWeather(true);
}

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the image."));
    reader.readAsDataURL(file);
  });
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not prepare the image."));
    image.src = dataUrl;
  });
}

async function fileToImagePayload(file) {
  if (!file) return null;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Upload JPG, PNG, or WEBP images only.");
  }
  if (file.size > 8_000_000) {
    throw new Error("Image must be smaller than 8 MB before optimization.");
  }

  const dataUrl = await readImageFile(file);
  const source = await loadImage(dataUrl);
  const maxSide = 1024;
  const scale = Math.min(1, maxSide / Math.max(source.naturalWidth || source.width, source.naturalHeight || source.height));
  const width = Math.max(1, Math.round((source.naturalWidth || source.width) * scale));
  const height = Math.max(1, Math.round((source.naturalHeight || source.height) * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { alpha: false });
  context.drawImage(source, 0, 0, width, height);

  const optimized = canvas.toDataURL("image/jpeg", 0.72);
  return {
    name: file.name,
    mimeType: "image/jpeg",
    data: optimized.split(",")[1]
  };
}

function renderAnalysisValue(value) {
  if (Array.isArray(value)) {
    return `<ul>${value.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
  }
  if (value && typeof value === "object") {
    return `<pre>${escapeHtml(JSON.stringify(value, null, 2))}</pre>`;
  }
  return `<p>${escapeHtml(value || "-")}</p>`;
}

function formatLabel(key) {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, char => char.toUpperCase());
}

function compactText(value, fallback = "-") {
  if (Array.isArray(value)) return value.filter(Boolean).join(", ") || fallback;
  if (value && typeof value === "object") return JSON.stringify(value);
  return String(value || fallback);
}

function renderListPreview(value, limit = 4) {
  const items = Array.isArray(value)
    ? value
    : String(value || "").split(/[.;]\s+/).filter(Boolean);
  return items.length
    ? `<ul>${items.slice(0, limit).map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
    : `<p>-</p>`;
}

function confidenceNumber(analysis) {
  const direct = Number(analysis.confidencePercentage);
  if (!Number.isNaN(direct)) return Math.max(0, Math.min(100, direct));
  const text = String(analysis.confidence || "");
  if (text.toLowerCase().includes("high")) return 78;
  if (text.toLowerCase().includes("medium")) return 58;
  return 35;
}

function confidenceLabel(confidence) {
  if (confidence >= 80) return "High confidence";
  if (confidence >= 55) return "Moderate confidence";
  return "Low confidence";
}

function confidenceAdvice(confidence) {
  if (confidence >= 80) return "Prediction is strong, but field verification is still recommended before treatment.";
  if (confidence >= 55) return "Prediction is useful for screening. Confirm symptoms locally before taking action.";
  return "Prediction is uncertain. Upload a clearer close-up and ask a local expert before treatment.";
}

function renderCropReport(payload) {
  const result = document.getElementById("cropResult");
  const analysis = payload.analysis || {};
  const confidence = confidenceNumber(analysis);
  const lowConfidence = confidence < 55;
  const label = confidenceLabel(confidence);
  const source = payload.source === "google-ai-studio"
    ? `Google AI Studio${payload.model ? ` · ${payload.model}` : ""}`
    : payload.source === "roboflow"
      ? `Roboflow${payload.model ? ` · ${payload.model}` : ""}`
    : payload.source === "roboflow-setup"
      ? "Roboflow setup needed"
    : payload.source === "quota-fallback"
      ? "AI quota fallback"
      : "Local fallback";
  const disease = analysis.diseaseName || "Unknown condition";
  const summary = analysis.localizedSummary || analysis.cropHealthStatus || "Review the diagnosis details below.";
  const priorityCards = [
    { title: "Detected issue", value: compactText(analysis.detectedIssues || disease), tone: "issue" },
    { title: "Treatment", value: compactText(analysis.recommendedTreatment), tone: "care" },
    { title: "Expert check", value: compactText(analysis.expertAdviceRequired), tone: "expert" }
  ];
  const hiddenKeys = new Set([
    "diseaseName",
    "confidencePercentage",
    "cropHealthStatus",
    "localizedSummary",
    "detectedIssues",
    "recommendedTreatment",
    "expertAdviceRequired"
  ]);

  result.innerHTML = `
    <div class="diagnosis-hero">
      <div>
        <span class="badge">${escapeHtml(source)}</span>
        <h3>${escapeHtml(disease)}</h3>
        <p>${escapeHtml(summary)}</p>
      </div>
      <div class="confidence-ring" style="--value:${confidence}">
        <strong>${confidence}%</strong>
        <span>confidence</span>
      </div>
    </div>
    ${lowConfidence ? `<div class="warning-box strong">AI analysis has limitations. Please consult a local agricultural expert before applying major treatments.</div>` : ""}
    <div class="result-card-grid">
      ${priorityCards.map(card => `
        <article class="result-summary-card ${card.tone}">
          <span>${escapeHtml(card.title)}</span>
          <p>${escapeHtml(card.value)}</p>
        </article>
      `).join("")}
    </div>
    <section class="confidence-chart" style="--confidence:${confidence}">
      <div class="confidence-chart-head">
        <div>
          <h3>Prediction confidence</h3>
          <p>${escapeHtml(confidenceAdvice(confidence))}</p>
        </div>
        <span class="status-pill ${confidence < 55 ? "risk" : "good"}">${escapeHtml(label)}</span>
      </div>
      <div class="confidence-scale" aria-label="Prediction confidence ${confidence} percent">
        <span class="band low">Low</span>
        <span class="band medium">Medium</span>
        <span class="band high">High</span>
        <i class="confidence-marker"></i>
      </div>
    </section>
    <div class="care-grid">
      <section>
        <h3>Visible symptoms</h3>
        ${renderListPreview(analysis.symptoms)}
      </section>
      <section>
        <h3>Prevention methods</h3>
        ${renderListPreview(analysis.preventionMethods)}
      </section>
      <section>
        <h3>Next steps</h3>
        ${renderListPreview(analysis.nextSteps)}
      </section>
      <section>
        <h3>Weather guidance</h3>
        <p>${escapeHtml(compactText(analysis.weatherGuidance))}</p>
      </section>
    </div>
    <details class="full-report">
      <summary>View full AI report</summary>
      <div class="result-list">
        ${Object.entries(analysis)
          .filter(([key]) => !hiddenKeys.has(key))
          .map(([key, value]) => `
          <section>
            <h3>${escapeHtml(formatLabel(key))}</h3>
            ${renderAnalysisValue(value)}
          </section>
        `).join("")}
      </div>
    </details>`;
}

function renderCropAnalysis(payload) {
  const analysis = payload.analysis || {};
  const confidence = confidenceNumber(analysis);
  const source = payload.source === "google-ai-studio"
    ? `Google AI Studio${payload.model ? ` Â· ${payload.model}` : ""}`
    : payload.source === "roboflow"
      ? `Roboflow${payload.model ? ` Â· ${payload.model}` : ""}`
    : payload.source === "roboflow-setup"
      ? "Roboflow setup needed"
    : payload.source === "quota-fallback"
      ? "AI quota fallback"
      : "Local fallback";
  const disease = analysis.diseaseName || "Unknown condition";
  renderCropReport(payload);
  saveHistory({
    type: "scan",
    title: disease,
    confidence,
    source,
    rawSource: payload.source,
    model: payload.model,
    createdAt: new Date().toISOString(),
    analysis
  });
}

function saveHistory(item) {
  const historyItem = {
    id: window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    ...item
  };
  state.history = [historyItem, ...state.history].slice(0, 20);
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
  renderHistory();
}

function openHistoryItem(id) {
  const item = state.history.find(entry => entry.id === id);
  if (!item) return showToast("Saved report was not found.");
  renderCropReport({
    source: item.rawSource || item.source,
    model: item.model,
    analysis: item.analysis
  });
  switchPage("doctor");
  showToast("Opened saved report.");
  document.getElementById("cropResult").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderHistory() {
  const normalize = items => items.map((item, index) => {
    if (item.id) return item;
    item.id = `${item.createdAt || "saved"}-${index}`;
    return item;
  });
  const render = items => {
    const normalizedItems = normalize(items);
    return normalizedItems.length
    ? normalizedItems.map(item => {
      const confidence = Number(item.confidence || 0);
      const date = new Date(item.createdAt);
      const dateText = Number.isNaN(date.getTime()) ? "Saved report" : date.toLocaleString();
      const status = confidence < 55 ? "Needs check" : "Review ready";
      const summary = item.analysis?.localizedSummary || item.analysis?.reasoning || "Tap to reopen the saved diagnosis report.";
      return `
      <button class="history-item" type="button" data-history-id="${escapeHtml(item.id)}">
        <span class="history-icon">${confidence < 55 ? "!" : "OK"}</span>
        <div class="history-main">
          <div class="history-title-row">
            <b>${escapeHtml(item.title || item.type || "Crop report")}</b>
            <span class="history-open">Open report</span>
          </div>
          <p>${escapeHtml(summary)}</p>
          <div class="history-tags">
            <span>${escapeHtml(dateText)}</span>
            <span>${escapeHtml(item.source || "Saved diagnosis")}</span>
          </div>
        </div>
        <div class="history-meta">
          <span class="status-pill ${confidence < 55 ? "risk" : "good"}">${confidence}%</span>
          <small>${status}</small>
        </div>
      </button>
    `;
    }).join("")
    : `<div class="empty-state history-empty"><b>No saved reports yet</b><span>Run a crop scan, then return here to reopen the full diagnosis anytime.</span></div>`;
  };
  const total = state.history.length;
  const latest = state.history[0]?.createdAt ? new Date(state.history[0].createdAt).toLocaleString() : "No scans yet";
  document.getElementById("historySummary").innerHTML = `
    <div><b>${total}</b><span>Saved reports</span></div>
    <div><b>${escapeHtml(latest)}</b><span>Latest scan</span></div>
    <div><b>Click any card</b><span>Reopen without using AI quota</span></div>
  `;
  document.getElementById("historyList").innerHTML = render(state.history);
  document.getElementById("recentHistory").innerHTML = render(state.history.slice(0, 3));
  document.querySelectorAll("[data-history-id]").forEach(button => {
    button.addEventListener("click", () => openHistoryItem(button.dataset.historyId));
  });
}

function appendChat(role, content) {
  const messages = document.getElementById("chatMessages");
  const node = document.createElement("article");
  node.className = `chat-message ${role}`;
  node.innerHTML = content;
  messages.appendChild(node);
  messages.scrollTop = messages.scrollHeight;
}

function renderChatReply(payload) {
  const reply = payload.reply || {};
  const confidence = Number(reply.confidencePercentage || 35);
  appendChat("assistant", `
    <div class="chat-answer-head">
      <b>Recommendation</b>
      <span class="status-pill ${confidence < 55 ? "risk" : "good"}">${confidence}%</span>
    </div>
    <p>${escapeHtml(reply.answer || "No answer returned.")}</p>
    <div class="progress-wrap slim"><span style="width:${confidence}%"></span></div>
    <div class="chat-detail-grid">
      <div class="chat-detail"><strong>Reasoning</strong><span>${escapeHtml(reply.reasoning || "-")}</span></div>
      <div class="chat-detail"><strong>Weather advice</strong><span>${escapeHtml(reply.weatherAwareAdvice || "-")}</span></div>
      <div class="chat-detail"><strong>Next steps</strong>${renderAnalysisValue(reply.nextSteps || [])}</div>
      <div class="chat-detail"><strong>Limitations</strong><span>${escapeHtml(Array.isArray(reply.limitations) ? reply.limitations.join(", ") : reply.limitations || "-")}</span></div>
    </div>
    <div class="warning-box">${escapeHtml(reply.expertWarning || "Consult a local expert for serious crop problems.")}</div>
  `);
}

document.querySelectorAll("[data-auth-tab]").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll("[data-auth-tab]").forEach(item => item.classList.remove("active"));
    tab.classList.add("active");
    const isLogin = tab.dataset.authTab === "login";
    document.getElementById("loginForm").classList.toggle("hidden", !isLogin);
    document.getElementById("registerForm").classList.toggle("hidden", isLogin);
  });
});

document.querySelectorAll(".nav-btn").forEach(button => {
  button.addEventListener("click", () => {
    switchPage(button.dataset.page);
    if (isMobileLayout()) setSidebarOpen(false);
  });
});

document.getElementById("menuToggle").addEventListener("click", () => {
  const open = isMobileLayout()
    ? document.body.classList.contains("sidebar-open")
    : !document.body.classList.contains("sidebar-collapsed");
  setSidebarOpen(!open);
});

document.getElementById("sidebarBackdrop").addEventListener("click", () => setSidebarOpen(false));

window.addEventListener("resize", () => {
  if (isMobileLayout()) {
    document.body.classList.remove("sidebar-collapsed");
    setSidebarOpen(false);
  } else {
    document.body.classList.remove("sidebar-open");
    document.getElementById("sidebarBackdrop").classList.add("hidden");
    document.getElementById("menuToggle").setAttribute(
      "aria-expanded",
      String(!document.body.classList.contains("sidebar-collapsed"))
    );
  }
});

document.querySelectorAll("[data-jump]").forEach(button => {
  button.addEventListener("click", () => switchPage(button.dataset.jump));
});

document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => {
    const textarea = document.querySelector("#chatForm [name='message']");
    textarea.value = button.dataset.prompt;
    textarea.focus();
  });
});

document.getElementById("loginForm").addEventListener("submit", event => {
  event.preventDefault();
  handleAuth(event.currentTarget, "/api/login");
});

document.getElementById("registerForm").addEventListener("submit", event => {
  event.preventDefault();
  handleAuth(event.currentTarget, "/api/register");
});

document.getElementById("logoutBtn").addEventListener("click", clearAuth);
document.getElementById("weatherBtn").addEventListener("click", () => loadWeather(false));
document.getElementById("useLocationBtn").addEventListener("click", () => loadWeather(true));

document.getElementById("languageSelect").addEventListener("change", event => {
  state.language = event.currentTarget.value;
  localStorage.setItem(STORAGE_KEYS.language, state.language);
  applyTranslations();
  renderProfile();
});

document.getElementById("doctorLanguage").addEventListener("change", event => {
  state.language = event.currentTarget.value;
  document.getElementById("languageSelect").value = state.language;
  localStorage.setItem(STORAGE_KEYS.language, state.language);
  applyTranslations();
});

document.getElementById("themeBtn").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  applyTheme();
});

document.getElementById("clearHistoryBtn").addEventListener("click", () => {
  state.history = [];
  localStorage.setItem(STORAGE_KEYS.history, "[]");
  renderHistory();
});

document.getElementById("quickSoilType").addEventListener("change", event => {
  syncSoilType(event.currentTarget.value, "quick");
});

document.querySelector("#cropForm [name='soilType']").addEventListener("change", event => {
  syncSoilType(event.currentTarget.value, "form");
});

document.getElementById("cropImage").addEventListener("change", event => {
  const file = event.currentTarget.files[0];
  const preview = document.getElementById("imagePreview");
  if (!file) {
    preview.classList.add("hidden");
    preview.innerHTML = "";
    return;
  }
  const imageUrl = URL.createObjectURL(file);
  preview.innerHTML = `<img src="${imageUrl}" alt="Selected crop image preview" /><span>${escapeHtml(file.name)}</span>`;
  preview.classList.remove("hidden");
});

document.getElementById("cropForm").addEventListener("submit", async event => {
  event.preventDefault();
  const result = document.getElementById("cropResult");
  const selectedImage = document.getElementById("cropImage").files[0];
  if (!selectedImage) {
    result.innerHTML = `<div class="friendly-error">Please upload a crop image first. Other details are optional.</div>`;
    return;
  }
  result.innerHTML = "<div class=\"loading-state\"><span></span>Analyzing crop image and field details...</div>";
  try {
    const form = event.currentTarget;
    const requestPayload = formToObject(form);
    delete requestPayload.cropImage;
    requestPayload.language = state.language;
    const soilRecommendation = getSoilRecommendation(requestPayload.soilType);
    if (soilRecommendation) {
      requestPayload.soilRecommendedCrops = soilRecommendation.crops.join(", ");
      requestPayload.soilRecommendationNote = soilRecommendation.note;
    }
    requestPayload.image = await fileToImagePayload(selectedImage);
    requestPayload.weather = state.weather;
    const responsePayload = await api("/api/crop-prediction", {
      method: "POST",
      body: JSON.stringify(requestPayload)
    });
    renderCropAnalysis(responsePayload);
  } catch (error) {
    result.innerHTML = `<div class="friendly-error">${escapeHtml(error.message)}</div>`;
  }
});

document.getElementById("chatForm").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const payload = formToObject(form);
  if (!payload.message.trim()) return showToast("Please type a farming question.");
  payload.language = state.language;
  payload.weather = state.weather;
  appendChat("user", `<p>${escapeHtml(payload.message)}</p>`);
  appendChat("assistant pending", `<div class="loading-state"><span></span>Thinking with weather and crop context...</div>`);
  try {
    const responsePayload = await api("/api/advisory-chat", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    document.querySelector(".chat-message.pending")?.remove();
    renderChatReply(responsePayload);
  } catch (error) {
    document.querySelector(".chat-message.pending")?.remove();
    appendChat("assistant", `<div class="friendly-error">${escapeHtml(error.message)}</div>`);
  }
});

applyTheme();
applyTranslations();
renderHistory();
renderAuth();
