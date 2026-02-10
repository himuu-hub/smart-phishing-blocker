import { checkUrl } from "./rules.js";
import { checkWithGoogle } from "./safeBrowsing.js";

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

chrome.webNavigation.onBeforeNavigate.addListener((details) => {
  if (details.frameId === 0) handleCheck(details);
});

async function handleCheck(details) {
  const url = details.url;
  if (!url.startsWith("http")) return;

  const domain = new URL(url).hostname;

  // 1️⃣ cache check
  if (await isCachedBad(domain)) {
    blockSite(details.tabId, url, ["Cached phishing domain"]);
    return;
  }

  // 2️⃣ local rules
  const localReasons = checkUrl(url);
  if (localReasons.length === 0) return;

  // 3️⃣ Google API
  let apiHit = false;
  try {
    apiHit = await checkWithGoogle(url);
  } catch (e) {}

if (localReasons.length > 0 || apiHit) {

  if (apiHit) {
    await setCachedBad(domain);
  }

  blockSite(details.tabId, url, [
    ...localReasons,
    ...(apiHit ? ["Flagged by Google Safe Browsing"] : [])
  ]);
}

}

/* ---------- HELPERS ---------- */

async function isCachedBad(domain) {
  const { cache = {} } = await chrome.storage.local.get("cache");
  const entry = cache[domain];
  if (!entry) return false;
  return Date.now() - entry.time < CACHE_TTL;
}

async function setCachedBad(domain) {
  const { cache = {} } = await chrome.storage.local.get("cache");
  cache[domain] = { time: Date.now() };
  await chrome.storage.local.set({ cache });
}

function blockSite(tabId, url, reasons) {
  chrome.storage.session.set({
    lastBlocked: { url, reasons }
  });

  incrementStats();

  chrome.tabs.update(tabId, {
    url: chrome.runtime.getURL("warning.html")
  });
}

function incrementStats() {
  chrome.storage.local.get(["blockedCount"], (d) => {
    chrome.storage.local.set({
      blockedCount: (d.blockedCount || 0) + 1
    });
  });

}
