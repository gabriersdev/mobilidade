export const STORAGE_PREFIX = "mobilidade-app-";

export const STORAGE_KEYS = {
  CONFIGS: `${STORAGE_PREFIX}configs`,
  SEARCH_HISTORY: `${STORAGE_PREFIX}search-history`,
  BUS_SEARCH_HISTORY: `${STORAGE_PREFIX}bus-search-history`,
  LIVE_CONFIGS: `${STORAGE_PREFIX}live-configs`,
};

export const EXTERNAL_LINK_REL = "noopener noreferrer";
export const EXTERNAL_LINK_TARGET = "_blank";

export const EXTERNAL_LINK_PROPS = {
  rel: EXTERNAL_LINK_REL,
  target: EXTERNAL_LINK_TARGET,
};

export const GOOGLE_MAPS_CONFIG = {
  API_KEY: "AIzaSyDLVLgUmpHx7VfSA0qTMhYdKW1SVXKFTak",
  EMBED_BASE_URL: "https://www.google.com/maps/embed/v1/place",
  SEARCH_BASE_URL: "https://www.google.com/maps/search/?api=1&query=",
  DEFAULT_CITY_SUFFIX: "cidade+sabara+minas+gerais",
};

export const EXTERNAL_URLS = {
  GMAIL_INBOX: "https://mail.google.com/mail/u/0/#inbox",
  HCAPTCHA_PRIVACY: "https://www.hcaptcha.com/privacy?hl=pt-BR",
  HCAPTCHA_TERMS: "https://www.hcaptcha.com/terms?hl=pt-BR",
  GITHUB_REPO: "https://github.com/gabriersdev/mobilidade/",
  GITHUB_NEW_ISSUE: "https://github.com/gabriersdev/mobilidade/issues/new",
  LOTUS_FAVICON: "https://raw.githubusercontent.com/lotus-media/media-kit/refs/heads/main/favicon.svg",
  WEATHER_SABARA: "https://weather.com/pt-BR/clima/hoje/l/646250a76bd16287c123337146826b2b02f52060e24a29adb2c9b6fb33965539",
  IPIFY_API: "https://api64.ipify.org?format=json",
};

export const NAV_BREAKPOINTS = {
  MOBILE: 766,
  DESKTOP_NAV: 991,
  STICKY_DESKTOP: 1200,
};

export const HISTORY_LIMITS = {
  SEARCH: 5,
  BUS_SEARCH: 10,
};

export const HISTORY_ITEMS_PER_PAGE = 10;

export const TIMING = {
  CLOCK_INTERVAL_MS: 1000,
  SOCKET_STALE_PACKET_MS: 800,
  PREDICTION_RESUBSCRIBE_SECONDS: 60,
  DEPARTURE_PROXIMITY_SECONDS: 15 * 60,
  SHARE_TOOLTIP_MS: 2000,
  BUS_TIMES_DELAY_MS: 3000,
  LIVE_NEW_TAG_LIMIT: "2025-11-14T23:59:00",
};
