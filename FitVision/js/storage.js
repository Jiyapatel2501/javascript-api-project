/* ==========================================================
   storage.js  -  everything that reads or writes LocalStorage
   LocalStorage = small data saved inside this browser only.
   Uploaded photos are NEVER saved here.
   ========================================================== */

const STORAGE_KEYS = {
  scans: "fitvision_scans",        // saved body scan records (newest first)
  weights: "fitvision_weights",    // weight records
  workout: "fitvision_workout",    // the workout you are building now
  history: "fitvision_history",    // finished workouts
  activity: "fitvision_activity",  // recent activity messages
  mode: "fitvision_mode",          // "demo" or "live"
  userId: "fitvision_user_id"      // random id sent as external_user_id
};

/* ---------- Basic helpers ---------- */

// Read a value from LocalStorage. Returns "fallback" if nothing is saved.
function loadData(key, fallback) {
  try {
    const text = localStorage.getItem(key);
    return text ? JSON.parse(text) : fallback;
  } catch (error) {
    console.error("Could not read " + key, error);
    return fallback;
  }
}

// Save a value to LocalStorage.
function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("Could not save " + key, error);
    return false;
  }
}

/* ---------- Mode (Demo or Live) ---------- */

// Demo is the default so you never use API credits by accident.
function getMode() {
  return loadData(STORAGE_KEYS.mode, "demo");
}
function setMode(mode) {
  saveData(STORAGE_KEYS.mode, mode);
}

/* ---------- Body scans ---------- */

function getScans() {
  return loadData(STORAGE_KEYS.scans, []);
}

// Add a new scan record at the top of the list (keeps the latest 30).
function saveScan(record) {
  const scans = getScans();
  scans.unshift(record);
  saveData(STORAGE_KEYS.scans, scans.slice(0, 30));
}

function getScanById(id) {
  return getScans().find(function (scan) { return scan.id === id; });
}

/* ---------- Weight records ---------- */
/* source is "manual" (typed by you), "live" or "demo" (from a scan) */

function getWeights() {
  return loadData(STORAGE_KEYS.weights, []);
}
function addWeightRecord(kg, source) {
  const weights = getWeights();
  weights.push({ date: new Date().toISOString(), kg: kg, source: source });
  saveData(STORAGE_KEYS.weights, weights.slice(-100));
}

/* ---------- Current workout ---------- */

function getWorkout() {
  return loadData(STORAGE_KEYS.workout, []);
}
function saveWorkout(list) {
  saveData(STORAGE_KEYS.workout, list);
}

// Add an exercise to the workout. Returns "added" or "exists".
function addExerciseToWorkout(exercise) {
  const workout = getWorkout();
  const already = workout.some(function (item) { return item.exerciseId === exercise.id; });
  if (already) { return "exists"; }

  workout.push({
    uid: "w_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    exerciseId: exercise.id,
    name: exercise.name,
    bodyPart: exercise.bodyPart,
    equipment: exercise.equipment,
    sets: 3,
    reps: 10,
    weight: "",
    done: false
  });
  saveWorkout(workout);
  return "added";
}

/* ---------- Finished workouts ---------- */

function getHistory() {
  return loadData(STORAGE_KEYS.history, []);
}
function addHistoryEntry(entry) {
  const history = getHistory();
  history.push(entry);
  saveData(STORAGE_KEYS.history, history.slice(-100));
}

/* ---------- Recent activity ---------- */

function getActivity() {
  return loadData(STORAGE_KEYS.activity, []);
}
function addActivity(text) {
  const list = getActivity();
  list.unshift({ text: text, date: new Date().toISOString() });
  saveData(STORAGE_KEYS.activity, list.slice(0, 20));
}

/* ---------- Anonymous id for the Body Scan API ---------- */

function getLocalUserId() {
  let id = loadData(STORAGE_KEYS.userId, null);
  if (!id) {
    id = "fitvision_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
    saveData(STORAGE_KEYS.userId, id);
  }
  return id;
}

/* ---------- Clear everything ---------- */

function clearAllData() {
  Object.values(STORAGE_KEYS).forEach(function (key) {
    localStorage.removeItem(key);
  });
}
