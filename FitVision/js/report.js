/* ==========================================================
   report.js  -  Phase 4: the Body Scan Report (report.html)
   Shows the saved result. Missing values show "N/A".
   ========================================================== */

const reportRoot = document.querySelector("#reportRoot");

// Which scan to show: ?id=... in the address, otherwise the newest one
function findReportRecord() {
  const id = new URLSearchParams(window.location.search).get("id");
  if (id) { return getScanById(id); }
  const scans = getScans();
  return scans.length ? scans[0] : null;
}

/* ---------- Small building blocks ---------- */

// A card with a label and a value
function metricCard(label, value, unit, decimals) {
  return '<div class="card stat">' +
    '<div class="stat-label">' + escapeHTML(label) + '</div>' +
    '<div class="stat-value">' + escapeHTML(formatValue(value, unit, decimals)) + '</div></div>';
}

// A card with a label, a value and a progress bar (bar assumes a 0 to 100 score)
function scoreCard(label, value) {
  const number = toNumber(value);
  const width = number === null ? 0 : Math.max(0, Math.min(100, number));
  return '<div class="card stat">' +
    '<div class="stat-label">' + escapeHTML(label) + '</div>' +
    '<div class="stat-value">' + escapeHTML(formatValue(value)) + '</div>' +
    '<div class="bar" aria-hidden="true"><span style="width:' + width + '%"></span></div></div>';
}

// A card with a title and some text
function textCard(title, value) {
  return '<div class="card"><h2>' + escapeHTML(title) + '</h2><p>' + escapeHTML(formatValue(value)) + '</p></div>';
}

// Photo guidance: a reason plus a list of tips
function guidanceCard(reason, tips) {
  const hasTips = Array.isArray(tips) && tips.length > 0;
  let html = '<div class="card"><h2>Photo guidance</h2>';
  if (reason) { html += '<p>' + escapeHTML(reason) + '</p>'; }
  if (hasTips) {
    html += '<ul class="plain-list">' + tips.map(function (tip) { return '<li>' + escapeHTML(tip) + '</li>'; }).join("") + '</ul>';
  }
  if (!reason && !hasTips) { html += '<p>N/A</p>'; }
  return html + '</div>';
}

function section(title, cards, gridClass) {
  return '<h2 class="section-title">' + escapeHTML(title) + '</h2><div class="' + (gridClass || "stat-grid") + '">' + cards + '</div>';
}

// The body fat range bar (scale 0 to 60 percent)
function rangeCard(low, high) {
  const lowNumber = toNumber(low);
  const highNumber = toNumber(high);
  let visual = '<p>Range values were not returned for this scan.</p>';

  if (lowNumber !== null && highNumber !== null) {
    const scaleMax = 60;
    const left = Math.max(0, Math.min(100, (lowNumber / scaleMax) * 100));
    const width = Math.max(2, Math.min(100 - left, ((highNumber - lowNumber) / scaleMax) * 100));
    visual =
      '<p class="range-values">' + escapeHTML(formatValue(lowNumber, "%")) + ' to ' + escapeHTML(formatValue(highNumber, "%")) + '</p>' +
      '<div class="range-track" aria-hidden="true"><div class="range-fill" style="left:' + left + '%;width:' + width + '%"></div></div>' +
      '<div class="range-scale"><span>0%</span><span>60%</span></div>';
  }

  return '<div class="card"><h2>Body fat range</h2>' + visual +
    '<p class="hint">This is an indicative range, not a validated accuracy measurement. Your real body fat could be inside or outside it.</p></div>';
}

/* ---------- Draw the whole report ---------- */

function renderReport(record) {
  // Short helper: get one value from this record's API result
  function get(key) { return getValueByPath(record.result, SCAN_FIELDS[key]); }

  let html =
    '<div class="report-head">' +
    '<div>' + sourceBadge(record.source) + ' <span class="muted">' + escapeHTML(formatDate(get("scanDate") || record.date)) + '</span></div>' +
    '<div class="button-row"><a class="btn" href="body-scan.html">New scan</a><a class="btn btn-outline" href="progress.html">View progress</a></div>' +
    '</div>';

  if (record.source === "demo") {
    html += '<div class="alert alert-info">This report uses sample data from Demo Mode. It is not a real scan of your photo.</div>';
  }

  // A. Body composition
  html += section("Body composition",
    metricCard("Body fat", get("bodyFatPercent"), "%") +
    metricCard("Body fat category", get("bodyFatCategory")) +
    metricCard("Body fat mass", get("bodyFatMass"), "kg") +
    metricCard("Lean mass", get("leanMass"), "kg") +
    metricCard("Body type", get("bodyType")) +
    metricCard("BMI", get("bmi")) +
    metricCard("BMI category", get("bmiCategory")));

  // F. Body fat range (shown next to composition)
  html += '<div class="two-col spaced">' + rangeCard(get("rangeLow"), get("rangeHigh")) + '</div>';

  // B. Fitness scores
  html += section("Fitness scores",
    scoreCard("Muscle score", get("muscleScore")) +
    scoreCard("Symmetry score", get("symmetryScore")) +
    scoreCard("Fitness score", get("fitnessScore")));

  // C. Estimated measurements
  html += section("Estimated measurements",
    metricCard("Shoulder width", get("shoulderWidth"), "cm") +
    metricCard("Waist circumference", get("waist"), "cm") +
    metricCard("Hip circumference", get("hip"), "cm") +
    metricCard("Waist-to-hip ratio", get("waistHipRatio"), "", 2));
  if (get("measurementsNote")) {
    html += '<p class="hint">' + escapeHTML(get("measurementsNote")) + '</p>';
  }

  // Best estimate: the API blends the photo with population averages when the photo is unclear
  if (get("correctedWaist") != null || get("correctedHip") != null || get("correctedRatio") != null) {
    html += section("Best estimate (blended with population averages)",
      metricCard("Waist circumference", get("correctedWaist"), "cm") +
      metricCard("Hip circumference", get("correctedHip"), "cm") +
      metricCard("Waist-to-hip ratio", get("correctedRatio"), "", 2));
    html += '<p class="hint">These numbers are blended with population averages, so they are not a real measurement from your photo.</p>';
  }

  // D. Insights returned by the API
  html += section("Insights from the scan",
    textCard("Body type details", get("bodyTypeDetails")) +
    textCard("Posture notes", get("postureNotes")) +
    textCard("Fat distribution", get("fatDistribution")) +
    metricCard("Muscle definition score", get("muscleDefinition")), "two-col");

  // E. Additional information
  html += section("Scan details",
    metricCard("Scan ID", get("scanId")) +
    metricCard("Scan date", formatDate(get("scanDate") || record.date)) +
    metricCard("Overall confidence", get("confidence")) +
    metricCard("Credits used", get("creditsUsed")) +
    metricCard("Credits remaining", get("creditsRemaining")));
  html += '<div class="two-col spaced">' + guidanceCard(get("guidanceReason"), get("guidanceTips")) + '</div>';

  // Disclaimer (required by the PRD)
  html += '<p class="disclaimer">Body Scan results are estimates for general fitness and wellness tracking. This API is not a medical device and its results should not be used for diagnosis or treatment.</p>';

  // Raw response: helps you check that SCAN_FIELDS in config.js match the real API
  html += '<details class="raw"><summary>Show the raw response (for developers)</summary><pre>' +
    escapeHTML(JSON.stringify(record.result, null, 2)) + '</pre></details>';

  reportRoot.innerHTML = html;
}

/* ---------- Start ---------- */

const reportRecord = findReportRecord();
if (reportRecord) {
  renderReport(reportRecord);
} else {
  reportRoot.innerHTML =
    '<div class="card empty"><p>There is no report to show yet. Do a body scan first.</p>' +
    '<a class="btn" href="body-scan.html">Start a body scan</a></div>';
}
