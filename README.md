# FitVision

FitVision is a responsive fitness dashboard built with HTML, CSS and vanilla JavaScript. It estimates body composition from a photo, lets you explore exercises, build workouts and track your progress. It is a beginner-level college project that uses the WorkoutX Body Scan API and Exercise API.

> Body Scan results are estimates for general fitness and wellness tracking. This API is not a medical device and its results should not be used for diagnosis or treatment.

## Features

- **Dashboard:** latest BMI and body fat, completed workouts, saved scans and recent activity.
- **Body Scan:** photo upload with preview, form validation (JPEG, PNG or WebP, up to 15 MB) and loading and error handling.
- **Body Scan Report:** body composition, fitness scores, measurements, AI insights, body fat range and scan details. Missing values show "N/A" and are never invented.
- **Exercise Library:** search, filters, exercise cards, a details popup and "Load more".
- **Workout Tracker:** add exercises, set sets, reps and weight, tick them off and finish the workout.
- **Progress:** record tables, a weight log and graphs (weight, body fat, BMI and workout activity). A graph only appears once there are 2 or more records.
- **Demo Mode and Live API Mode:** test the whole site with sample data and no API credits. Sample data is always labelled.
- **Responsive design:** a dark theme, a sidebar that collapses into a mobile menu.

## Tech stack

- HTML5, CSS3, vanilla JavaScript (no frameworks, no backend)
- Browser Fetch API and FormData
- LocalStorage for saved data
- Chart.js (from a CDN) for the graphs

## Project structure

FitVision/
├── index.html, body-scan.html, report.html,
│   exercises.html, workout.html, progress.html, about.html
├── css/        style.css, responsive.css
├── js/
│   ├── config.js      API settings and field maps
│   ├── storage.js     LocalStorage helpers
│   ├── sampleData.js  Demo Mode data
│   ├── main.js        shared code (menu, helpers, mode switch)
│   ├── dashboard.js, bodyScan.js, report.js,
│   └── exercises.js, workout.js, progress.js
└── assets/     images, icons

## Getting started

1. Clone or download this repository.
2. Open the folder in VS Code and run `index.html` with the **Live Server** extension. You can also double-click `index.html`.
3. The site opens in **Demo Mode**, so no API keys are needed.

### Using the live APIs

1. Get keys from [WorkoutX](https://workoutxapp.com): a Body Scan key (`bsk_...`) and an Exercise key (`wx_...`).
2. Paste them into `js/config.js`.
3. Confirm the Exercise API version (v1 or v2) in the WorkoutX docs and set the `baseURL`.
4. Switch to **Live API** in the sidebar.

> **Security note:** API keys in frontend JavaScript are visible in the browser. Use this setup for local testing only, and never commit real keys to GitHub.

## Privacy

Uploaded photos are sent for analysis and are **never** saved. Only numbers (scan summaries, weights and workouts) are stored in your browser's LocalStorage. You can remove them with the **Clear all data** button.

## Screenshots

<img width="1920" height="1080" alt="dashboard" src="https://github.com/user-attachments/assets/95473ab7-ec56-43e3-9513-3723a546d800" />
<img width="1920" height="1080" alt="bodyscan" src="https://github.com/user-attachments/assets/f71c3a17-b341-4055-9995-1b38555ea7a5" />
<img width="1920" height="1080" alt="workout-tracker" src="https://github.com/user-attachments/assets/0f86021f-4008-49fc-99ca-ab93030edf8e" />
<img width="1920" height="1080" alt="progress" src="https://github.com/user-attachments/assets/71f9eab6-37a1-430c-960d-7c9a59b9487e" />



## Credits

Exercise and body scan data by [WorkoutX](https://workoutxapp.com). Graphs by [Chart.js](https://www.chartjs.org).

Explanation Video:
URL : https://drive.google.com/file/d/1Z_hm_Vty6xonqD1EqWPPPM5njAbcCXeV/view?usp=sharing
