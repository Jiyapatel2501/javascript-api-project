/* ==========================================================
   config.js  -  ALL API settings live here (and only here)
   ----------------------------------------------------------
   1. Paste your own keys where it says YOUR_..._API_KEY.
   2. Keys in frontend JavaScript can be seen by anyone who
      opens the browser tools. Use this for local testing only
      and NEVER upload real keys to GitHub.
   3. The Exercise API version (v1 or v2) must be confirmed in
      the WorkoutX documentation. If it is v2, change the
      exercise baseURL below. Nothing else needs to change.
   ========================================================== */

const API_CONFIG = {
  // Body Scan API (keys look like: bsk_...)
  bodyScan: {
    baseURL: "https://bodyscan.workoutxapp.com/v1",
    header: "X-BodyScan-Key",
    endpoint: "/analyze",
    apiKey: "bsk_a7ce9f9b640143ec88124bfb6ed88b12"
  },

  // Exercise API (keys look like: wx_...)
  exercise: {
    baseURL: "https://api.workoutxapp.com/v1",
    header: "X-WorkoutX-Key",
    endpoint: "/exercises",
    apiKey: "wx_295dfc8afd1023424dc0aeb243ce087b8e1117d84ca42823bf98ba41",

    // WorkoutX also documents "?api-key=YOUR_KEY". The header is preferred.
    // Set useQueryKey to true only if the header method gives you errors.
    useQueryKey: false,
    queryKeyName: "api-key",

    // How many exercises to request per page ("limit" parameter)
    pageSize: 24
  }
};

/* ----------------------------------------------------------
   FIELD MAPS  -  "where do I find each value in the response?"

   IMPORTANT: Please verify these names. Do a real request, look at
   the JSON in the browser console (F12), and edit the right-hand
   side of each line if the API uses a different name.
   Dots mean "inside": "body_fat_range.low" is response.body_fat_range.low
   The rest of the website only uses these maps, so this is the ONLY
   place you need to change.
   ---------------------------------------------------------- */

// Body Scan response (used by the report, dashboard and progress pages)
// These names were checked against a real WorkoutX Body Scan response.
const SCAN_FIELDS = {
  bodyFatPercent:   "body_composition.body_fat_percentage",
  bodyFatCategory:  "body_composition.body_fat_category",
  bodyFatMass:      "body_composition.body_fat_mass_kg",
  leanMass:         "body_composition.lean_mass_kg",
  bodyType:         "body_composition.body_type",
  bmi:              "body_composition.bmi",
  bmiCategory:      "body_composition.bmi_category",
  rangeLow:         "body_composition.body_fat_range.low",
  rangeHigh:        "body_composition.body_fat_range.high",
  muscleScore:      "scores.muscle_score",
  symmetryScore:    "scores.symmetry_score",
  fitnessScore:     "scores.fitness_score",
  shoulderWidth:    "estimated_measurements.shoulder_width_cm",
  waist:            "estimated_measurements.waist_circumference_cm",
  hip:              "estimated_measurements.hip_circumference_cm",
  waistHipRatio:    "estimated_measurements.waist_to_hip_ratio",
  measurementsNote: "estimated_measurements.note",
  correctedWaist:   "corrected_measurements.waist_circumference_cm",
  correctedHip:     "corrected_measurements.hip_circumference_cm",
  correctedRatio:   "corrected_measurements.waist_to_hip_ratio",
  bodyTypeDetails:  "ai_insights.body_type_detail",
  postureNotes:     "ai_insights.posture_notes",
  fatDistribution:  "ai_insights.fat_distribution",
  muscleDefinition: "ai_insights.muscle_definition_score",
  scanId:           "scan_id",
  scanDate:         "created_at",
  confidence:       "meta.overall_confidence",
  guidanceReason:   "photo_guidance.reason",
  guidanceTips:     "photo_guidance.tips",
  creditsUsed:      "credits.used",
  creditsRemaining: "credits.remaining"
};

// Exercise response (used by the Exercise Library and Workout Tracker)
const EXERCISE_FIELDS = {
  id:               "id",
  name:             "name",
  bodyPart:         "bodyPart",
  target:           "target",
  secondaryMuscles: "secondaryMuscles",
  equipment:        "equipment",
  effortLevel:      "effortLevel",
  instructions:     "instructions",
  gif:              "gifUrl"
};
