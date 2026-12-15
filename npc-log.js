document.addEventListener("DOMContentLoaded", () => {
  const npcLog = document.getElementById("npcLog");

  function render(log) {
    npcLog.innerHTML = "";
    log.slice().reverse().forEach(entry => {
      npcLog.appendChild(Object.assign(document.createElement("li"), { textContent: entry }));
    });
  }

  let cached = loadSavedArray("npcTradeLog");
  render(cached);

  window.addEventListener("storage", e => {
    if (e.key === "npcTradeLog") {
      cached = loadSavedArray("npcTradeLog");
      render(cached);
    }
  });
});
