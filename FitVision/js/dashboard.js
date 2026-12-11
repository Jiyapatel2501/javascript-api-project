/* ==========================================================
   dashboard.js  -  Phase 2: the Dashboard (index.html)
   Reads saved data from LocalStorage and draws the cards.
   ========================================================== */

// Say good morning / afternoon / evening
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) { return "Good morning"; }
  if (hour < 18) { return "Good afternoon"; }
  return "Good evening";
}

// One small stat card
function statCard(label, value, note) {
  return '<div class="card stat">' +
    '<div class="stat-label">' + escapeHTML(label) + '</div>' +
    '<div class="stat-value">' + escapeHTML(value) + '</div>' +
    '<div class="stat-note">' + escapeHTML(note || "") + '</div>' +
    '</div>';
}

function renderStats(latest, history, scans) {
  const summary = latest ? latest.summary : null;
  const bmi = summary ? formatValue(summary.bmi) : "-";
  const bmiNote = summary && summary.bmiCategory ? summary.bmiCategory : "No scan yet";
  const fat = summary ? formatValue(summary.bodyFat, "%") : "-";
  const fatNote = summary && summary.bodyFatCategory ? summary.bodyFatCategory : "No scan yet";

  document.querySelector("#statGrid").innerHTML =
    statCard("Latest BMI", bmi, bmiNote) +
    statCard("Body fat", fat, fatNote) +
    statCard("Workouts completed", String(history.length), history.length ? "Keep it up" : "None finished yet") +
    statCard("Scans saved", String(scans.length), "Saved in this browser");
}

function renderLatestScan(latest) {
  const box = document.querySelector("#latestScan");

  // Friendly empty state when there is no data
  if (!latest) {
    box.innerHTML =
      '<h2>Latest body scan</h2>' +
      '<div class="empty"><p>You have not done a body scan yet. Upload a photo to get your first estimate.</p>' +
      '<a class="btn" href="body-scan.html">Start a body scan</a></div>';
    return;
  }

  const s = latest.summary;
  box.innerHTML =
    '<h2>Latest body scan</h2>' +
    '<p>' + sourceBadge(latest.source) + ' ' + escapeHTML(formatDate(latest.date)) + '</p>' +
    '<ul class="data-list">' +
    '<li><span>Body fat</span><strong>' + escapeHTML(formatValue(s.bodyFat, "%")) + '</strong></li>' +
    '<li><span>BMI</span><strong>' + escapeHTML(formatValue(s.bmi)) + '</strong></li>' +
    '<li><span>Fitness score</span><strong>' + escapeHTML(formatValue(s.fitnessScore)) + '</strong></li>' +
    '<li><span>Muscle score</span><strong>' + escapeHTML(formatValue(s.muscleScore)) + '</strong></li>' +
    '</ul>' +
    '<a class="btn btn-outline" href="report.html?id=' + encodeURIComponent(latest.id) + '">View full report</a>';
}

function renderActivity() {
  const box = document.querySelector("#recentActivity");
  const activity = getActivity().slice(0, 6);

  if (activity.length === 0) {
    box.innerHTML = '<h2>Recent activity</h2><p>Nothing yet. Your scans and workouts will show up here.</p>';
    return;
  }

  let items = "";
  activity.forEach(function (entry) {
    items += '<li><span>' + escapeHTML(entry.text) + '</span><span class="muted">' + escapeHTML(formatDate(entry.date)) + '</span></li>';
  });
  box.innerHTML = '<h2>Recent activity</h2><ul class="activity-list">' + items + '</ul>';
}

function renderDashboard() {
  const scans = getScans();
  const history = getHistory();
  const latest = scans.length ? scans[0] : null;

  document.querySelector("#welcomeTitle").textContent = getGreeting() + ", welcome to FitVision";
  renderStats(latest, history, scans);
  renderLatestScan(latest);
  renderActivity();
}

renderDashboard();
