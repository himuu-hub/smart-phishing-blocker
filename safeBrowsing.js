const API_KEY = "__ADD_YOUR_KEY__";


export async function checkWithGoogle(url) {
  const endpoint =
    `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${API_KEY}`;

  const body = {
    client: {
      clientId: "phishing-blocker",
      clientVersion: "1.1"
    },
    threatInfo: {
      threatTypes: ["MALWARE", "SOCIAL_ENGINEERING"],
      platformTypes: ["ANY_PLATFORM"],
      threatEntryTypes: ["URL"],
      threatEntries: [{ url }]
    }
  };

  const res = await fetch(endpoint, {
    method: "POST",
    body: JSON.stringify(body)
  });

  const data = await res.json();
  return data.matches ? true : false;
}
