/* ==========================================================
   progress.js  -  Phase 7: Progress (progress.html)
   Lists saved records and draws graphs with Chart.js.
   Graphs only appear when there are at least 2 real records.
   ========================================================== */

const MIN_POINTS = 2;               // records needed before a graph is drawn
const currentMode = getMode();

/* ---------- Which records belong in the graphs? ---------- */
// Graphs use only the current mode (sample OR live) plus weights you typed yourself,
// so sample data and real results are never mixed in one line.
function usableForGraph(record) {
  return record.source === currentMode || record.source === "manual";
}

// Scans oldest first, only the current mode, only records that have a number for this field
function scanPoints(field) {
  return getScans().filter(function (scan) { return scan.source === currentMode; })
    .reverse()
    .map(function (scan) { return { date: scan.date, value: toNumber(scan.summary[field]) }; })
    .filter(function (point) { return point.value !== null; });
}

function weightPoints() {
  return getWeights().filter(usableForGraph)
    .sort(function (a, b) { return new Date(a.date) - new Date(b.date); })
    .map(function (w) { return { date: w.date, value: toNumber(w.kg) }; })
    .filter(function (point) { return point.value !== null; });
}

function shortDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

/* ---------- Charts ---------- */

// Draw a chart in a card, or show a message if there is not enough data
function drawChart(boxId, title, points, type, unitLabel) {
  const box = document.querySelector("#" + boxId);
  const modeNote = currentMode === "demo" ? " (sample data)" : "";
  let html = '<h2>' + escapeHTML(title) + escapeHTML(modeNote) + '</h2>';

  if (points.length < MIN_POINTS) {
    box.innerHTML = html + '<p class="hint">Not enough records yet. A graph appears after at least ' + MIN_POINTS + ' records.</p>';
    return;
  }
  if (typeof Chart === "undefined") {
    box.innerHTML = html + '<p class="hint">The chart library could not load. Check your internet connection.</p>';
    return;
  }

  box.innerHTML = html + '<div class="chart-box"><canvas></canvas></div>';

  new Chart(box.querySelector("canvas"), {
    type: type,
    data: {
      labels: points.map(function (p) { return shortDate(p.date); }),
      datasets: [{
        label: unitLabel,
        data: points.map(function (p) { return p.value; }),
        borderColor: "#c6f432",
        backgroundColor: type === "bar" ? "#c6f432" : "rgba(198,244,50,0.15)",
        tension: 0.3,
        fill: type === "line",
        borderRadius: 6
      }]
    },
    options: {
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: "#2e3330" } },
        y: { grid: { color: "#2e3330" }, beginAtZero: type === "bar" }
      }
    }
  });
}

function drawAllCharts() {
  if (typeof Chart !== "undefined") {
    Chart.defaults.color = "#9aa29c";
    Chart.defaults.font.family = '"DM Sans", sans-serif';
  }

  drawChart("weightChart", "Weight (kg)", weightPoints(), "line", "Weight (kg)");
  drawChart("fatChart", "Body fat (%)", scanPoints("bodyFat"), "line", "Body fat (%)");
  drawChart("bmiChart", "BMI", scanPoints("bmi"), "line", "BMI");

  const activity = getHistory().map(function (entry) { return { date: entry.date, value: entry.completed }; });
  drawChart("activityChart", "Workout activity (exercises completed)", activity, "bar", "Exercises completed");
}

/* ---------- Tables ---------- */

function tableOrMessage(rows, headers, emptyText) {
  if (rows.length === 0) { return '<p class="hint">' + escapeHTML(emptyText) + '</p>'; }
  const head = headers.map(function (h) { return '<th>' + escapeHTML(h) + '</th>'; }).join("");
  return '<div class="table-wrap"><table><thead><tr>' + head + '</tr></thead><tbody>' + rows.join("") + '</tbody></table></div>';
}

function renderLatest() {
  const scans = getScans();
  const box = document.querySelector("#latestValues");
  if (scans.length === 0) {
    box.innerHTML = '<div class="card empty"><p>No scans yet. Your latest BMI and body fat will appear here.</p><a class="btn" href="body-scan.html">Start a body scan</a></div>';
    return;
  }
  const s = scans[0].summary;
  box.innerHTML =
    '<div class="card stat"><div class="stat-label">Latest BMI</div><div class="stat-value">' + escapeHTML(formatValue(s.bmi)) + '</div><div class="stat-note">' + escapeHTML(s.bmiCategory || "") + '</div></div>' +
    '<div class="card stat"><div class="stat-label">Latest body fat</div><div class="stat-value">' + escapeHTML(formatValue(s.bodyFat, "%")) + '</div><div class="stat-note">' + escapeHTML(s.bodyFatCategory || "") + '</div></div>' +
    '<div class="card stat"><div class="stat-label">From</div><div class="stat-note">' + sourceBadge(scans[0].source) + '</div></div>';
}

function renderScanTable() {
  const rows = getScans().map(function (scan) {
    return '<tr><td>' + escapeHTML(formatDate(scan.date)) + '</td><td>' + sourceBadge(scan.source) + '</td>' +
      '<td>' + escapeHTML(formatValue(scan.summary.weightKg, "kg")) + '</td>' +
      '<td>' + escapeHTML(formatValue(scan.summary.bmi)) + '</td>' +
      '<td>' + escapeHTML(formatValue(scan.summary.bodyFat, "%")) + '</td>' +
      '<td><a href="report.html?id=' + encodeURIComponent(scan.id) + '">View report</a></td></tr>';
  });
  document.querySelector("#scanTable").innerHTML =
    tableOrMessage(rows, ["Date", "Source", "Weight", "BMI", "Body fat", ""], "No body scans saved yet.");
}

function renderWeightTable() {
  const rows = getWeights().slice().reverse().slice(0, 15).map(function (w) {
    return '<tr><td>' + escapeHTML(formatDate(w.date)) + '</td><td>' + escapeHTML(formatValue(w.kg, "kg")) + '</td><td>' + sourceBadge(w.source) + '</td></tr>';
  });
  document.querySelector("#weightTable").innerHTML = tableOrMessage(rows, ["Date", "Weight", "Source"], "No weight records yet.");
}

function renderHistoryTable() {
  const rows = getHistory().slice().reverse().slice(0, 15).map(function (h) {
    return '<tr><td>' + escapeHTML(formatDate(h.date)) + '</td><td>' + escapeHTML(h.completed + " of " + h.total) + '</td><td>' + escapeHTML(formatValue(h.exercises)) + '</td></tr>';
  });
  document.querySelector("#historyTable").innerHTML = tableOrMessage(rows, ["Date", "Completed", "Exercises"], "No finished workouts yet.");
}

/* ---------- Add a weight record by hand ---------- */

document.querySelector("#weightForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const input = document.querySelector("#newWeight");
  const error = document.querySelector("#newWeightError");
  const kg = Number(input.value);

  if (input.value.trim() === "" || isNaN(kg) || kg < 30 || kg > 300) {
    error.textContent = "Weight must be between 30 and 300 kg.";
    return;
  }
  error.textContent = "";
  addWeightRecord(kg, "manual");
  input.value = "";
  showToast("Weight saved");
  renderWeightTable();
  drawChart("weightChart", "Weight (kg)", weightPoints(), "line", "Weight (kg)");
});

/* ---------- Start ---------- */

renderLatest();
renderScanTable();
renderWeightTable();
renderHistoryTable();
drawAllCharts();
