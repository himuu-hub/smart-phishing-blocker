export const blockedDomains = [
  "paypa1.com",
  "faceb00k-login.net",
  "secure-google-login.com"
];

export function checkUrl(url) {
  const reasons = [];

  try {
    const u = new URL(url);
    const host = u.hostname;

    if (blockedDomains.includes(host)) {
      reasons.push("Known phishing domain");
    }

    if (host.match(/\d+\.\d+\.\d+\.\d+/)) {
      reasons.push("IP address used instead of domain");
    }

    if (host.includes("login") || host.includes("verify")) {
      reasons.push("Suspicious keywords in domain");
    }

    if ((host.match(/-/g) || []).length >= 2) {
      reasons.push("Too many hyphens in domain");
    }

  } catch (e) {
    return [];
  }

  return reasons;
}
