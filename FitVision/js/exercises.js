/* ==========================================================
   exercises.js  -  Phase 5: Exercise Library (exercises.html)
   Search + filters + cards + details + Load More.
   Demo Mode uses SAMPLE_EXERCISES. Live Mode calls the API.
   ========================================================== */

const searchInput = document.querySelector("#searchInput");
const searchButton = document.querySelector("#searchButton");
const bodyPartSelect = document.querySelector("#bodyPartSelect");
const targetSelect = document.querySelector("#targetSelect");
const equipmentSelect = document.querySelector("#equipmentSelect");
const levelSelect = document.querySelector("#levelSelect");
const resetButton = document.querySelector("#resetButton");
const exerciseStatus = document.querySelector("#exerciseStatus");
const exerciseGrid = document.querySelector("#exerciseGrid");
const loadMoreButton = document.querySelector("#loadMoreButton");
const exerciseDialog = document.querySelector("#exerciseDialog");

// Body part categories from the PRD (value sent to the API, label shown to the user)
const BODY_PARTS = ["back", "cardio", "chest", "lower arms", "lower legs", "neck", "shoulders", "upper arms", "upper legs", "waist"];

// Remembers what is on screen
const exerciseState = { offset: 0, list: [], hasMore: false, isLoading: false };

// Remembers the option values we have seen (for the Target / Equipment / Difficulty menus)
const knownOptions = { target: new Set(), equipment: new Set(), level: new Set() };

/* ---------- Helpers ---------- */

function capitalize(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
}

// Turn the raw API object into a simple object. Field names come from EXERCISE_FIELDS (config.js).
function normalizeExercise(raw) {
  function get(
    
    key) { return getValueByPath(raw, EXERCISE_FIELDS[key]); }
  function toList(value) {
    if (Array.isArray(value)) { return value; }
    return value ? [String(value)] : [];
  }
  return {
    id: String(get("id") || ""),
    name: get("name") || "Unnamed exercise",
    bodyPart: get("bodyPart") || "",
    target: get("target") || "",
    secondaryMuscles: toList(get("secondaryMuscles")),
    equipment: get("equipment") || "",
    effortLevel: get("effortLevel") || "",
    instructions: toList(get("instructions")),
    gif: get("gif") || ""
  };
}

function getFilters() {
  return {
    name: searchInput.value.trim(),
    bodyPart: bodyPartSelect.value,
    target: targetSelect.value,
    equipment: equipmentSelect.value,
    effortLevel: levelSelect.value
  };
}

function showStatus(message, isError) {
  exerciseStatus.textContent = message;
  exerciseStatus.className = isError ? "alert" : "hint";
  exerciseStatus.hidden = !message;
}

/* ---------- Filling the dropdown menus ---------- */

function fillSelect(select, valuesSet, allLabel) {
  const selected = select.value;
  let html = '<option value="">' + allLabel + '</option>';
  Array.from(valuesSet).sort().forEach(function (value) {
    html += '<option value="' + escapeHTML(value) + '">' + escapeHTML(capitalize(String(value))) + '</option>';
  });
  select.innerHTML = html;
  select.value = selected;
}

function refreshOptionMenus() {
  fillSelect(targetSelect, knownOptions.target, "All target muscles");
  fillSelect(equipmentSelect, knownOptions.equipment, "All equipment");
  fillSelect(levelSelect, knownOptions.level, "Any difficulty");
}

// Remember values from exercises we have loaded so the menus can offer them
function rememberOptions(exercises) {
  exercises.forEach(function (ex) {
    if (ex.target) { knownOptions.target.add(ex.target); }
    if (ex.equipment) { knownOptions.equipment.add(ex.equipment); }
    if (ex.effortLevel) { knownOptions.level.add(ex.effortLevel); }
  });
  refreshOptionMenus();
}

/* ---------- Getting exercises ---------- */

// Demo Mode: filter the sample list in the browser
function getDemoExercises(filters) {
  return SAMPLE_EXERCISES.map(normalizeExercise).filter(function (ex) {
    if (filters.name && ex.name.toLowerCase().indexOf(filters.name.toLowerCase()) === -1) { return false; }
    if (filters.bodyPart && ex.bodyPart !== filters.bodyPart) { return false; }
    if (filters.target && ex.target !== filters.target) { return false; }
    if (filters.equipment && ex.equipment !== filters.equipment) { return false; }
    if (filters.effortLevel && ex.effortLevel !== filters.effortLevel) { return false; }
    return true;
  });
}

// Live Mode: ask the WorkoutX Exercise API
async function getLiveExercises(filters, offset) {
  const config = API_CONFIG.exercise;

  if (!config.apiKey || config.apiKey.indexOf("YOUR_") === 0) {
    throw new Error("Add your Exercise API key in js/config.js, or switch to Demo Mode in the sidebar.");
  }

  

  // Build the address: only filters that have a value are added
  const params = new URLSearchParams();
  Object.keys(filters).forEach(function (key) {
    if (filters[key]) { params.append(key, filters[key]); }
  });
  params.append("limit", config.pageSize);
  params.append("offset", offset);

  // Preferred: key in a header. Alternative: key in the address.
  const headers = {};
  if (config.useQueryKey) {
    params.append(config.queryKeyName, config.apiKey);
  } else {
    headers[config.header] = config.apiKey;
  }

  let response;
  try {
    response = await fetch(config.baseURL + config.endpoint + "?" + params.toString(), { headers: headers });
  } catch (error) {
    console.error(error);
    throw new Error("Could not reach the Exercise API. Check your internet connection. If the console (F12) mentions CORS, the API is not allowing requests from this page.");
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) { throw new Error("The API did not accept your key. Check the Exercise key in js/config.js."); }
    if (response.status === 404) { throw new Error("The API address was not found. Check the baseURL (v1 or v2) in js/config.js."); }
    if (response.status === 429) { throw new Error("Request limit reached for your plan. Please try again later."); }
    throw new Error("The Exercise API returned an error (" + response.status + ").");
  }

  const json = await response.json();
  console.log("Exercise API response:", json); // handy for checking field names

  // The list may be the response itself, or inside a property
  const list = Array.isArray(json) ? json : (json.data || json.exercises || json.results);
  if (!Array.isArray(list)) {
    throw new Error("The response was in an unexpected format. Open the console (F12) to see it.");
  }
  return list.map(normalizeExercise);
}

/* ---------- Drawing the cards ---------- */

function mediaHTML(ex) {
  if (ex.gif) {
    return '<img src="' + escapeHTML(ex.gif) + '" alt="' + escapeHTML(ex.name) + ' animation" loading="lazy">';
  }
  return '<span>No animation</span>';
}

function cardHTML(ex, index) {
  const tags = [ex.bodyPart, ex.equipment, ex.effortLevel].filter(Boolean).map(function (t) {
    return '<span class="tag">' + escapeHTML(t) + '</span>';
  }).join("");

  return '<article class="exercise-card">' +
    '<button type="button" class="exercise-open" data-index="' + index + '" aria-label="View details for ' + escapeHTML(ex.name) + '">' +
    '<div class="exercise-media">' + mediaHTML(ex) + '</div>' +
    '<h3>' + escapeHTML(ex.name) + '</h3></button>' +
    '<div class="tag-row">' + tags + '</div>' +
    '<button type="button" class="btn btn-small" data-add="' + index + '">Add to workout</button>' +
    '</article>';
}

function renderExercises() {
  if (exerciseState.list.length === 0) {
    exerciseGrid.innerHTML = "";
  } else {
    exerciseGrid.innerHTML = exerciseState.list.map(cardHTML).join("");
  }
  loadMoreButton.hidden = !exerciseState.hasMore;
}

/* ---------- Loading ---------- */

// reset = true starts again from the first page (new search / new filter)
async function loadExercises(reset) {
  if (exerciseState.isLoading) { return; }
  exerciseState.isLoading = true;
  loadMoreButton.disabled = true;

  if (reset) {
    exerciseState.offset = 0;
    exerciseState.list = [];
    exerciseGrid.innerHTML = "";
  }
  showStatus("Loading exercises...", false);

  try {
    const filters = getFilters();
    let items;
    if (getMode() === "demo") {
      items = getDemoExercises(filters);
      exerciseState.hasMore = false;
    } else {
      items = await getLiveExercises(filters, exerciseState.offset);
      exerciseState.hasMore = items.length >= API_CONFIG.exercise.pageSize;
      exerciseState.offset += items.length;
    }

    exerciseState.list = exerciseState.list.concat(items);
    if (getMode() === "live") { rememberOptions(items); }
    renderExercises();

    if (exerciseState.list.length === 0) {
      showStatus("No exercises found. Try a different search or filter.", false);
    } else {
      showStatus("Showing " + exerciseState.list.length + " exercises" + (getMode() === "demo" ? " (sample data)" : "") + ".", false);
    }
  } catch (error) {
    showStatus(error.message, true);
  }

  exerciseState.isLoading = false;
  loadMoreButton.disabled = false;
}

/* ---------- Details window ---------- */

function openDetails(ex) {
  const steps = ex.instructions.length
    ? '<ol class="steps">' + ex.instructions.map(function (s) { return '<li>' + escapeHTML(s) + '</li>'; }).join("") + '</ol>'
    : '<p class="hint">No instructions were provided for this exercise.</p>';

  exerciseDialog.innerHTML =
    '<div class="dialog-head"><h2>' + escapeHTML(ex.name) + '</h2>' +
    '<button type="button" class="btn btn-small" id="closeDialog">Close</button></div>' +
    '<div class="exercise-media dialog-media">' + mediaHTML(ex) + '</div>' +
    '<ul class="data-list">' +
    '<li><span>Target muscle</span><strong>' + escapeHTML(formatValue(ex.target)) + '</strong></li>' +
    '<li><span>Secondary muscles</span><strong>' + escapeHTML(formatValue(ex.secondaryMuscles)) + '</strong></li>' +
    '<li><span>Equipment</span><strong>' + escapeHTML(formatValue(ex.equipment)) + '</strong></li>' +
    '<li><span>Body part</span><strong>' + escapeHTML(formatValue(ex.bodyPart)) + '</strong></li>' +
    '<li><span>Difficulty</span><strong>' + escapeHTML(formatValue(ex.effortLevel)) + '</strong></li>' +
    '</ul>' +
    '<h3>Instructions</h3>' + steps +
    '<button type="button" class="btn" id="dialogAdd">Add to workout</button>';

  exerciseDialog.querySelector("#closeDialog").addEventListener("click", function () { exerciseDialog.close(); });
  exerciseDialog.querySelector("#dialogAdd").addEventListener("click", function () { addToWorkout(ex); });
  exerciseDialog.showModal();
}

function addToWorkout(ex) {
  const result = addExerciseToWorkout(ex);
  showToast(result === "added" ? ex.name + " added to your workout" : ex.name + " is already in your workout");
}

/* ---------- Events ---------- */

// One listener for the whole grid (works for cards added later too)
exerciseGrid.addEventListener("click", function (event) {
  const openButton = event.target.closest("[data-index]");
  const addButton = event.target.closest("[data-add]");
  if (openButton) { openDetails(exerciseState.list[Number(openButton.dataset.index)]); }
  if (addButton) { addToWorkout(exerciseState.list[Number(addButton.dataset.add)]); }
});

// Clicking the dark area outside the window closes it
exerciseDialog.addEventListener("click", function (event) {
  if (event.target === exerciseDialog) { exerciseDialog.close(); }
});

// Search only runs when you press the button or Enter (saves API requests)
searchButton.addEventListener("click", function () { loadExercises(true); });
searchInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") { loadExercises(true); }
});

[bodyPartSelect, targetSelect, equipmentSelect, levelSelect].forEach(function (select) {
  select.addEventListener("change", function () { loadExercises(true); });
});

resetButton.addEventListener("click", function () {
  searchInput.value = "";
  bodyPartSelect.value = "";
  targetSelect.value = "";
  equipmentSelect.value = "";
  levelSelect.value = "";
  loadExercises(true);
});

loadMoreButton.addEventListener("click", function () { loadExercises(false); });

/* ---------- Start ---------- */

// Body part menu uses the fixed categories from the PRD
bodyPartSelect.innerHTML = '<option value="">All body parts</option>' + BODY_PARTS.map(function (part) {
  return '<option value="' + part + '">' + capitalize(part) + '</option>';
}).join("");

// In Demo Mode we already know every option, so fill the menus now
if (getMode() === "demo") { rememberOptions(SAMPLE_EXERCISES.map(normalizeExercise)); }
else { refreshOptionMenus(); }

loadExercises(true);
