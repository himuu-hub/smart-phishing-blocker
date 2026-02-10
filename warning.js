const list = document.getElementById("reasons");
const allowBtn = document.getElementById("allow");

chrome.storage.session.get("lastBlocked", (data) => {
  const info = data.lastBlocked;
  if (!info) return;

  info.reasons.forEach(r => {
    const li = document.createElement("li");
    li.textContent = r;
    list.appendChild(li);
  });

  allowBtn.onclick = () => {
    chrome.storage.local.get(["allowList"], (d) => {
      const allowList = d.allowList || [];
      const domain = new URL(info.url).hostname;

      if (!allowList.includes(domain)) {
        allowList.push(domain);
      }

      chrome.storage.local.set({ allowList }, () => {
        window.location.href = info.url;
      });
    });
  };
});
