// ── Suspicious keywords list ──────────────────────────────────────────────────
const SUSPICIOUS_KEYWORDS = [
  "keylogger",
  "logger",
  "spyware",
  "spy",
  "hook",
  "spyhook",
  "rattools",
  "remoteadmin",
  "backdoor",
  "trojan",
  "rootkit",
  "stealer",
  "pwdump",
  "mimikatz",
  "darkcomet",
  "njrat",
  "hawkeye",
  "revealer",
  "ardamax",
];

// ── Main scan function ────────────────────────────────────────────────────────
function scanProcesses() {
  const input = document.getElementById("processInput").value.trim();

  if (!input) {
    shakeTextarea();
    return;
  }

  // Split on whitespace and/or newlines, remove empty entries
  const processes = input
    .split(/[\s,\n\r]+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  if (processes.length === 0) {
    shakeTextarea();
    return;
  }

  let safeCount = 0;
  let threatCount = 0;
  const resultsList = document.getElementById("resultsList");
  resultsList.innerHTML = "";

  processes.forEach((process, index) => {
    const lower = process.toLowerCase();
    const matchedKeyword = SUSPICIOUS_KEYWORDS.find((kw) =>
      lower.includes(kw)
    );
    const isThreat = !!matchedKeyword;

    if (isThreat) {
      threatCount++;
    } else {
      safeCount++;
    }

    // Build result item with a slight staggered delay
    const item = document.createElement("div");
    item.className = `result-item ${isThreat ? "threat" : "safe"}`;
    item.style.animationDelay = `${index * 40}ms`;

    item.innerHTML = `
      <span class="result-icon">${isThreat ? "⚠️" : "✅"}</span>
      <span class="result-label">${isThreat ? "Threat" : "Safe"}</span>
      <span class="result-name">${escapeHtml(process)}</span>
      ${isThreat ? `<span class="matched-keyword">matches: "${matchedKeyword}"</span>` : ""}
    `;

    resultsList.appendChild(item);
  });

  const total = safeCount + threatCount;

  // Update summary counts
  document.getElementById("safeCount").textContent = safeCount;
  document.getElementById("threatCount").textContent = threatCount;
  document.getElementById("totalCount").textContent = total;

  // Show/hide banners
  const threatBanner = document.getElementById("threatBanner");
  const safeBanner = document.getElementById("safeBanner");

  if (threatCount > 0) {
    threatBanner.style.display = "flex";
    document.getElementById("threatBannerText").textContent =
      `${threatCount} suspicious process${threatCount > 1 ? "es" : ""} detected! Review the threats listed above.`;
    safeBanner.style.display = "none";
  } else {
    safeBanner.style.display = "flex";
    threatBanner.style.display = "none";
  }

  // Show results section
  const resultsSection = document.getElementById("resultsSection");
  resultsSection.style.display = "flex";
  resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ── Clear function ────────────────────────────────────────────────────────────
function clearAll() {
  document.getElementById("processInput").value = "";
  document.getElementById("resultsList").innerHTML = "";
  document.getElementById("safeCount").textContent = "0";
  document.getElementById("threatCount").textContent = "0";
  document.getElementById("totalCount").textContent = "0";
  document.getElementById("threatBanner").style.display = "none";
  document.getElementById("safeBanner").style.display = "none";
  document.getElementById("resultsSection").style.display = "none";
  document.getElementById("processInput").focus();
}

// ── Helpers ───────────────────────────────────────────────────────────────────

// Prevent XSS when displaying user input in the DOM
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Visual feedback when textarea is empty on scan
function shakeTextarea() {
  const ta = document.getElementById("processInput");
  ta.style.borderColor = "#f87171";
  ta.style.boxShadow = "0 0 0 3px rgba(248, 113, 113, 0.25)";
  ta.focus();
  setTimeout(() => {
    ta.style.borderColor = "";
    ta.style.boxShadow = "";
  }, 1200);
}

// Allow pressing Ctrl+Enter to scan
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("processInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.ctrlKey) {
      scanProcesses();
    }
  });
});
