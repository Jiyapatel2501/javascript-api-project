/* ==========================================================
   sampleData.js  -  FAKE data used only in Demo Mode
   Everything here is sample data. The website always labels
   it "Sample data" so it is never mistaken for a real result.
   The names match SCAN_FIELDS and EXERCISE_FIELDS in config.js.
   ========================================================== */

// A pretend Body Scan API response (same shape as the real API)
const SAMPLE_SCAN_RESULT = {
  status: "success",
  scan_id: "DEMO-SAMPLE",
  body_composition: {
    body_fat_percentage: 18.5,
    body_fat_range: { low: 16, high: 21 },
    body_fat_category: "Average",
    body_fat_mass_kg: 13.9,
    lean_mass_kg: 61.1,
    body_type: "Mesomorph",
    bmi: 24.2,
    bmi_category: "Normal"
  },
  scores: { muscle_score: 72, symmetry_score: 81, fitness_score: 76 },
  estimated_measurements: {
    shoulder_width_cm: 44,
    waist_circumference_cm: 82,
    hip_circumference_cm: 96,
    waist_to_hip_ratio: 0.85
  },
  ai_insights: {
    body_type_detail: "Sample text: a balanced frame with moderate muscle and fat distribution.",
    fat_distribution: "balanced",
    posture_notes: "Sample text: shoulders look slightly rounded forward.",
    muscle_definition_score: 6
  },
  photo_guidance: {
    reason: "Sample text: this is not a real scan.",
    tips: ["Sample tip: stand straight, facing the camera.", "Sample tip: use bright, even lighting."]
  },
  meta: { overall_confidence: 0.8 },
  created_at: "",
  credits: { used: 0, remaining: null }
};

// A few pretend exercises (same field names as EXERCISE_FIELDS)
const SAMPLE_EXERCISES = [
  { id: "demo-1", name: "Push-up", bodyPart: "chest", target: "pectorals", secondaryMuscles: ["triceps", "shoulders"], equipment: "body weight", effortLevel: "beginner",
    instructions: ["Start in a high plank with hands under your shoulders.", "Lower your chest toward the floor, keeping your body in a straight line.", "Press back up to the start."] },
  { id: "demo-2", name: "Barbell Squat", bodyPart: "upper legs", target: "quads", secondaryMuscles: ["glutes", "hamstrings"], equipment: "barbell", effortLevel: "intermediate",
    instructions: ["Rest the bar on your upper back and stand with feet shoulder-width apart.", "Bend your knees and hips to lower down.", "Drive through your heels to stand up."] },
  { id: "demo-3", name: "Pull-up", bodyPart: "back", target: "lats", secondaryMuscles: ["biceps", "forearms"], equipment: "body weight", effortLevel: "advanced",
    instructions: ["Hang from a bar with an overhand grip.", "Pull your chest toward the bar.", "Lower yourself slowly."] },
  { id: "demo-4", name: "Plank", bodyPart: "waist", target: "abs", secondaryMuscles: ["shoulders"], equipment: "body weight", effortLevel: "beginner",
    instructions: ["Rest on your forearms and toes.", "Keep your body in a straight line.", "Hold the position."] },
  { id: "demo-5", name: "Dumbbell Shoulder Press", bodyPart: "shoulders", target: "delts", secondaryMuscles: ["triceps"], equipment: "dumbbell", effortLevel: "intermediate",
    instructions: ["Hold a dumbbell in each hand at shoulder height.", "Press the weights overhead.", "Lower them back to your shoulders."] },
  { id: "demo-6", name: "Dumbbell Bicep Curl", bodyPart: "upper arms", target: "biceps", secondaryMuscles: ["forearms"], equipment: "dumbbell", effortLevel: "beginner",
    instructions: ["Stand holding a dumbbell in each hand.", "Curl the weights up, keeping your elbows still.", "Lower them slowly."] },
  { id: "demo-7", name: "Walking Lunge", bodyPart: "upper legs", target: "glutes", secondaryMuscles: ["quads", "hamstrings"], equipment: "body weight", effortLevel: "beginner",
    instructions: ["Step forward with one leg.", "Lower until both knees are bent.", "Push off and step through with the other leg."] },
  { id: "demo-8", name: "Standing Calf Raise", bodyPart: "lower legs", target: "calves", secondaryMuscles: [], equipment: "body weight", effortLevel: "beginner",
    instructions: ["Stand tall with feet hip-width apart.", "Rise onto your toes.", "Lower your heels slowly."] },
  { id: "demo-9", name: "Jumping Jacks", bodyPart: "cardio", target: "cardiovascular system", secondaryMuscles: ["calves", "shoulders"], equipment: "body weight", effortLevel: "beginner",
    instructions: ["Stand with feet together and arms at your sides.", "Jump your feet out while raising your arms overhead.", "Jump back to the start."] },
  { id: "demo-10", name: "Wrist Curl", bodyPart: "lower arms", target: "forearms", secondaryMuscles: [], equipment: "dumbbell", effortLevel: "beginner",
    instructions: ["Rest your forearm on a bench, palm up, holding a dumbbell.", "Curl your wrist upward.", "Lower it slowly."] }
];
