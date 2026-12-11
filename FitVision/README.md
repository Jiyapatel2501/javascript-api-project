# FitVision

A dark fitness dashboard built with HTML, CSS and vanilla JavaScript (plus Chart.js for graphs).

## Run it
1. Open this folder in VS Code and use the "Live Server" extension (right-click `index.html` > Open with Live Server). Or just double-click `index.html`.
2. Demo Mode is on by default. No API keys needed.
3. For Live mode: paste your keys into `js/config.js`, then switch to "Live API" in the sidebar.

## Before using Live mode (please check)
- Confirm the Exercise API version (v1 or v2) in the WorkoutX docs and set `API_CONFIG.exercise.baseURL`.
- Check field names: do one real request, look at the JSON in the console (F12), and fix `SCAN_FIELDS` / `EXERCISE_FIELDS` in `js/config.js`.
- Check the option values sent for gender, goal and body part (`body-scan.html`, `js/exercises.js`).
- Never upload real API keys to GitHub.

## Test checklist (Phase 8)
- Every sidebar link opens, and the active link is highlighted.
- Shrink the window under 900px: the menu button opens and closes the sidebar.
- Body Scan: empty form shows errors; wrong file type and files over 15 MB are rejected; preview, remove and replace work.
- Demo scan: loading spinner, then a report labelled "Sample data". Dashboard and Progress update.
- Exercise Library: search, filters, details window, Add to workout.
- Workout Tracker: edit sets/reps/weight, tick, remove, finish workout.
- Progress: graphs appear only with 2+ records; log a weight; Clear all data works.
- Open the console (F12): no red errors.

## Files
- `js/config.js` API settings and field maps  - `js/storage.js` LocalStorage
- `js/main.js` shared code and Demo/Live switch  - `js/sampleData.js` demo data
- `js/dashboard.js` (extra file for Phase 2), `bodyScan.js`, `report.js`, `exercises.js`, `workout.js`, `progress.js`
