/* ==========================================================
   bodyScan.js  -  Phase 3: the Body Scan form (body-scan.html)
   Steps: preview photos -> validate -> send (Demo or Live)
          -> save the result -> go to the report page.
   ========================================================== */

const scanForm = document.querySelector("#scanForm");
const loadingOverlay = document.querySelector("#loadingOverlay");
const formMessage = document.querySelector("#formMessage");

const MAX_PHOTO_BYTES = 15 * 1024 * 1024;                       // 15 MB
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/* ---------- Small helpers ---------- */

// Show or clear the red error text under a field (its id is fieldId + "Error")
function setFieldError(fieldId, message) {
  document.querySelector("#" + fieldId + "Error").textContent = message;
}

function showFormMessage(message) {
  formMessage.textContent = message;
  formMessage.hidden = false;
  formMessage.scrollIntoView({ behavior: "smooth", block: "center" });
}

function showLoading(isLoading) {
  loadingOverlay.hidden = !isLoading;
}

/* ---------- Photo upload with preview ---------- */

// Returns an error message, or "" if the photo is fine
function checkPhoto(file) {
  if (ALLOWED_PHOTO_TYPES.indexOf(file.type) === -1) {
    return "Please choose a JPEG, PNG or WebP image.";
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return "This photo is larger than 15 MB. Please choose a smaller one.";
  }
  return "";
}

function setupPhotoInput(inputId, previewId) {
  const input = document.querySelector("#" + inputId);
  const preview = document.querySelector("#" + previewId);
  const image = preview.querySelector("img");
  const removeButton = preview.querySelector("button");

  function hidePreview() {
    if (image.src.indexOf("blob:") === 0) { URL.revokeObjectURL(image.src); }
    image.removeAttribute("src");
    preview.hidden = true;
  }

  // When a file is chosen (choosing again replaces the old photo)
  input.addEventListener("change", function () {
    hidePreview();
    const file = input.files[0];
    if (!file) { return; }

    const problem = checkPhoto(file);
    if (problem) {
      input.value = "";
      setFieldError(inputId, problem);
      return;
    }
    setFieldError(inputId, "");
    image.src = URL.createObjectURL(file);
    preview.hidden = false;
  });

  // Remove button
  removeButton.addEventListener("click", function () {
    input.value = "";
    hidePreview();
  });
}

setupPhotoInput("frontPhoto", "frontPreview");
setupPhotoInput("sidePhoto", "sidePreview");

/* ---------- Validation ---------- */

// Check one number field. Returns true if it is OK.
function checkNumberField(id, label, min, max, isRequired, unit) {
  const raw = document.querySelector("#" + id).value.trim();
  setFieldError(id, "");

  if (raw === "") {
    if (isRequired) { setFieldError(id, label + " is required."); return false; }
    return true;
  }
  const number = Number(raw);
  if (isNaN(number) || number < min || number > max) {
    setFieldError(id, label + " must be between " + min + " and " + max + " " + unit + ".");
    return false;
  }
  return true;
}

function validateForm() {
  let valid = true;

  // Front photo is required
  const front = document.querySelector("#frontPhoto").files[0];
  if (!front) {
    setFieldError("frontPhoto", "Please upload a front photo.");
    valid = false;
  } else {
    const problem = checkPhoto(front);
    setFieldError("frontPhoto", problem);
    if (problem) { valid = false; }
  }

  // Side photo is optional, but if it is there it must be valid
  const side = document.querySelector("#sidePhoto").files[0];
  setFieldError("sidePhoto", side ? checkPhoto(side) : "");
  if (side && checkPhoto(side)) { valid = false; }

  // Required numbers
  if (!checkNumberField("height", "Height", 100, 250, true, "cm")) { valid = false; }
  if (!checkNumberField("weight", "Weight", 30, 300, true, "kg")) { valid = false; }
  if (!checkNumberField("age", "Age", 18, 100, true, "years")) { valid = false; }

  // Gender is required
  setFieldError("gender", "");
  if (!document.querySelector("#gender").value) {
    setFieldError("gender", "Please choose a gender.");
    valid = false;
  }

  // Optional tape measurements
  if (!checkNumberField("waist", "Waist", 20, 250, false, "cm")) { valid = false; }
  if (!checkNumberField("hip", "Hip", 20, 250, false, "cm")) { valid = false; }
  if (!checkNumberField("neck", "Neck", 10, 100, false, "cm")) { valid = false; }

  return valid;
}

// Collect everything the user typed into one object
function getFormValues() {
  return {
    frontFile: document.querySelector("#frontPhoto").files[0],
    sideFile: document.querySelector("#sidePhoto").files[0],
    heightCm: document.querySelector("#height").value.trim(),
    weightKg: document.querySelector("#weight").value.trim(),
    age: document.querySelector("#age").value.trim(),
    gender: document.querySelector("#gender").value,
    goal: document.querySelector("#goal").value,
    waistCm: document.querySelector("#waist").value.trim(),
    hipCm: document.querySelector("#hip").value.trim(),
    neckCm: document.querySelector("#neck").value.trim()
  };
}

/* ---------- Demo Mode ---------- */

// Pretend to analyse: wait a moment, then return a copy of the sample result
async function runDemoScan() {
  await sleep(1500);
  const result = JSON.parse(JSON.stringify(SAMPLE_SCAN_RESULT));
  setValueByPath(result, SCAN_FIELDS.scanId, "DEMO-" + Date.now());
  setValueByPath(result, SCAN_FIELDS.scanDate, new Date().toISOString());
  return result;
}

/* ---------- Live API ---------- */

// Turn a failed response into a message a normal person can understand
async function buildApiErrorMessage(response) {
  let detail = "";
  try {
    const data = await response.json();
    detail = data.message || data.error || data.detail || "";
    if (typeof detail !== "string") { detail = JSON.stringify(detail); }
  } catch (error) {
    detail = "";
  }

  let message;
  if (response.status === 400 || response.status === 422) {
    message = "The API could not use the photo or details you sent. Try a clearer photo and check your numbers.";
  } else if (response.status === 401 || response.status === 403) {
    message = "The API did not accept your key. Check the Body Scan key in js/config.js.";
  } else if (response.status === 429) {
    message = "Too many requests or no credits left. Please wait a bit, then try again.";
  } else if (response.status >= 500) {
    message = "The Body Scan service has a problem right now. Please try again later.";
  } else {
    message = "The scan failed (error " + response.status + ").";
  }
  return detail ? message + " Details: " + detail : message;
}

async function runLiveScan(values) {
  const config = API_CONFIG.bodyScan;

  // Stop early if the key was never added
  if (!config.apiKey || config.apiKey.indexOf("YOUR_") === 0) {
    throw new Error("Add your Body Scan API key in js/config.js, or switch to Demo Mode in the sidebar.");
  }

  // FormData carries the photos and the numbers together
  const formData = new FormData();
  formData.append("front_photo", values.frontFile);
  formData.append("height_cm", values.heightCm);
  formData.append("weight_kg", values.weightKg);
  formData.append("age", values.age);
  formData.append("gender", values.gender);
  formData.append("external_user_id", getLocalUserId());

  // Optional fields: only send them if the user filled them in
  if (values.sideFile) { formData.append("side_photo", values.sideFile); }
  if (values.goal) { formData.append("goal", values.goal); }
  if (values.waistCm) { formData.append("tape_waist_cm", values.waistCm); }
  if (values.hipCm) { formData.append("tape_hip_cm", values.hipCm); }
  if (values.neckCm) { formData.append("tape_neck_cm", values.neckCm); }

  // Use the header name from config.js. Do NOT set Content-Type yourself:
  // the browser adds it (with the correct boundary) for FormData.
  const headers = {};
  headers[config.header] = config.apiKey;

  let response;
  try {
    response = await fetch(config.baseURL + config.endpoint, { method: "POST", headers: headers, body: formData });
  } catch (error) {
    console.error(error);
    throw new Error("Could not reach the Body Scan API. Check your internet connection. If the browser console (F12) mentions CORS, the API is not allowing requests from this page.");
  }

  if (!response.ok) {
    throw new Error(await buildApiErrorMessage(response));
  }
  return await response.json();
}

/* ---------- Save and go to the report ---------- */

// A short summary used by the Dashboard and Progress pages
function buildSummary(result, values) {
  return {
    weightKg: Number(values.weightKg),
    bmi: toNumber(getValueByPath(result, SCAN_FIELDS.bmi)),
    bmiCategory: getValueByPath(result, SCAN_FIELDS.bmiCategory) || "",
    bodyFat: toNumber(getValueByPath(result, SCAN_FIELDS.bodyFatPercent)),
    bodyFatCategory: getValueByPath(result, SCAN_FIELDS.bodyFatCategory) || "",
    muscleScore: toNumber(getValueByPath(result, SCAN_FIELDS.muscleScore)),
    symmetryScore: toNumber(getValueByPath(result, SCAN_FIELDS.symmetryScore)),
    fitnessScore: toNumber(getValueByPath(result, SCAN_FIELDS.fitnessScore))
  };
}

// Photos are NOT saved. Only numbers and the API result are stored.
function saveScanRecord(result, mode, values) {
  const record = {
    id: "scan_" + Date.now(),
    date: new Date().toISOString(),
    source: mode,
    input: { heightCm: Number(values.heightCm), weightKg: Number(values.weightKg), age: Number(values.age), gender: values.gender, goal: values.goal },
    result: result,
    summary: buildSummary(result, values)
  };
  saveScan(record);
  addWeightRecord(record.input.weightKg, mode);
  addActivity(mode === "demo" ? "Created a body scan report (sample data)" : "Completed a body scan");
  return record;
}



/* ---------- Submit ---------- */

scanForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  formMessage.hidden = true;

  if (!validateForm()) {
    showFormMessage("Please fix the highlighted fields and try again.");
    return;
  }

  const values = getFormValues();
  const mode = getMode();
  showLoading(true);

  try {
    const result = (mode === "demo") ? await runDemoScan() : await runLiveScan(values);
    console.log("Body scan result:", result); // handy for checking field names
    const record = saveScanRecord(result, mode, values);
    window.location.href = "report.html?id=" + encodeURIComponent(record.id);
  } catch (error) {
    showLoading(false);
    showFormMessage(error.message);
  }
});
