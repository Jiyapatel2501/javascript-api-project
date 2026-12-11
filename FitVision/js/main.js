/* ==========================================================
   main.js  -  code shared by every page
   1. Mobile menu   2. Helper functions   3. Demo/Live switch
   4. Mode banner   5. Clear Data buttons
   ========================================================== */

/* ---------- 1. Mobile menu ---------- */

const menuToggle = document.querySelector("#menuToggle");
const sidebar = document.querySelector("#sidebar");
const overlay = document.querySelector("#overlay");

function openMenu() {
  sidebar.classList.add("is-open");
  overlay.classList.add("is-visible");
  menuToggle.setAttribute("aria-expanded", "true");
}

function closeMenu() {
  sidebar.classList.remove("is-open");
  overlay.classList.remove("is-visible");
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", function () {
  if (sidebar.classList.contains("is-open")) { closeMenu(); } else { openMenu(); }
});
overlay.addEventListener("click", closeMenu);
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") { closeMenu(); }
});
window.addEventListener("resize", function () {
  if (window.innerWidth > 900) { closeMenu(); }
});

/* ---------- 2. Helper functions (used by many pages) ---------- */

// Make text safe before putting it into HTML (stops broken layout / injected code)
function escapeHTML(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, function (char) { return map[char]; });
}

// Read a value from an object using a path like "body_fat_range.low"
function getValueByPath(obj, path) {
  if (!obj || !path) { return undefined; }
  return path.split(".").reduce(function (current, key) {
    return (current === null || current === undefined) ? undefined : current[key];
  }, obj);
}

// Write a value into an object using a path (used for demo data)
function setValueByPath(obj, path, value) {
  const keys = path.split(".");
  let current = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    if (typeof current[keys[i]] !== "object" || current[keys[i]] === null) { current[keys[i]] = {}; }
    current = current[keys[i]];
  }
  current[keys[keys.length - 1]] = value;
}

// Turn a value into a number, or null if it is missing / not a number
function toNumber(value) {
  if (value === null || value === undefined || value === "") { return null; }
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

// Turn any API value into display text. Missing values become "N/A" (we never invent values).
function formatValue(value, unit, decimals) {
  if (value === null || value === undefined || value === "") { return "N/A"; }
  if (Array.isArray(value)) { return value.length ? value.join(", ") : "N/A"; }
  if (typeof value === "object") { return JSON.stringify(value); }

  let text = value;
  if (typeof value === "number") {
    text = decimals !== undefined ? value.toFixed(decimals) : (Number.isInteger(value) ? value : value.toFixed(1));
  }
  if (!unit) { return String(text); }
  return unit === "%" ? text + "%" : text + " " + unit;
}

// Show a date like "10 Dec 2026, 6:30 pm". If it is not a real date, show it as-is.
function formatDate(value) {
  if (!value) { return "N/A"; }
  const date = new Date(value);
  if (isNaN(date.getTime())) { return String(value); }
  return date.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

// Small badge that says where a record came from
function sourceBadge(source) {
  if (source === "demo") { return '<span class="badge badge-demo">Sample data</span>'; }
  if (source === "live") { return '<span class="badge badge-live">Live result</span>'; }
  return '<span class="badge">Entered by you</span>';
}

// Wait for some milliseconds (used to fake loading in Demo Mode)
function sleep(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

// Small message at the bottom of the screen
function showToast(message) {
  const old = document.querySelector(".toast");
  if (old) { old.remove(); }
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(function () { toast.remove(); }, 2500);
}

/* ---------- 3. Demo / Live switch (added to the sidebar) ---------- */

function setupModeSwitch() {
  const box = document.createElement("div");
  box.className = "mode-box";
  box.innerHTML =
    '<p class="mode-label">Data mode</p>' +
    '<div class="mode-switch" role="group" aria-label="Data mode">' +
    '<button type="button" data-mode="demo">Demo</button>' +
    '<button type="button" data-mode="live">Live API</button>' +
    '</div>';
  sidebar.insertBefore(box, sidebar.querySelector(".sidebar-note"));

  const current = getMode();
  box.querySelectorAll("button").forEach(function (button) {
    if (button.dataset.mode === current) { button.classList.add("active"); }
    button.addEventListener("click", function () {
      setMode(button.dataset.mode);
      window.location.reload(); // reload so the page uses the new mode
    });
  });
}

/* ---------- 4. Banner that says which mode is on ---------- */

function showModeBanner() {
  const main = document.querySelector(".main");
  const banner = document.createElement("div");
  banner.className = "mode-banner";
  banner.textContent = getMode() === "demo"
    ? "Demo Mode is on. Scans and exercises are sample data and no API credits are used."
    : "Live API Mode is on. Requests go to WorkoutX and use your API credits.";
  main.insertBefore(banner, main.firstChild);
}

/* ---------- 5. Clear Data buttons ---------- */

function setupClearDataButtons() {
  document.querySelectorAll("[data-clear-data]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (confirm("Delete all FitVision data saved in this browser? This cannot be undone.")) {
        clearAllData();
        window.location.reload();
      }
    });
  });
}

/* ---------- 6. Refresh saved summaries ---------- */
// Older live scans saved their BMI / body fat using the wrong field names.
// The full result is still stored, so we read the numbers again with the current SCAN_FIELDS.
function refreshScanSummaries() {
  const scans = getScans();
  let changed = false;
  scans.forEach(function (scan) {
    if (scan.source !== "live" || !scan.result) { return; }
    const fresh = {
      bmi: toNumber(getValueByPath(scan.result, SCAN_FIELDS.bmi)),
      bmiCategory: getValueByPath(scan.result, SCAN_FIELDS.bmiCategory) || "",
      bodyFat: toNumber(getValueByPath(scan.result, SCAN_FIELDS.bodyFatPercent)),
      bodyFatCategory: getValueByPath(scan.result, SCAN_FIELDS.bodyFatCategory) || "",
      muscleScore: toNumber(getValueByPath(scan.result, SCAN_FIELDS.muscleScore)),
      symmetryScore: toNumber(getValueByPath(scan.result, SCAN_FIELDS.symmetryScore)),
      fitnessScore: toNumber(getValueByPath(scan.result, SCAN_FIELDS.fitnessScore))
    };
    if (JSON.stringify(fresh) !== JSON.stringify({ bmi: scan.summary.bmi, bmiCategory: scan.summary.bmiCategory, bodyFat: scan.summary.bodyFat, bodyFatCategory: scan.summary.bodyFatCategory, muscleScore: scan.summary.muscleScore, symmetryScore: scan.summary.symmetryScore, fitnessScore: scan.summary.fitnessScore })) {
      Object.assign(scan.summary, fresh);
      changed = true;
    }
  });
  if (changed) { saveData(STORAGE_KEYS.scans, scans); }
}

refreshScanSummaries();
setupModeSwitch();
showModeBanner();
setupClearDataButtons();
