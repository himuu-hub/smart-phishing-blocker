chrome.storage.local.get(["blockedCount", "lastBlock"], (d) => {
  document.getElementById("count").textContent =
    `Blocked: ${d.blockedCount || 0}`;

  if (d.lastBlock) {
    document.getElementById("last").textContent =
      `Last: ${d.lastBlock.domain} @ ${d.lastBlock.time}`;
  }
});
