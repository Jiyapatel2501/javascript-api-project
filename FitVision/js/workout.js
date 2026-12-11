/* ==========================================================
   workout.js  -  Phase 6: Workout Tracker (workout.html)
   The workout is saved in LocalStorage after every change.
   ========================================================== */

const workoutList = document.querySelector("#workoutList");
const workoutSummary = document.querySelector("#workoutSummary");
const finishButton = document.querySelector("#finishButton");
const workoutHistoryBox = document.querySelector("#workoutHistory");

function renderWorkout() {
  const workout = getWorkout();
  const doneCount = workout.filter(function (item) { return item.done; }).length;

  workoutSummary.textContent = doneCount + " of " + workout.length + " exercises completed";
  finishButton.disabled = doneCount === 0;

  // Friendly empty state
  if (workout.length === 0) {
    workoutList.innerHTML = '<div class="card empty"><p>Your workout is empty. Pick exercises from the library to build it.</p>' +
      '<a class="btn" href="exercises.html">Open Exercise Library</a></div>';
    return;
  }

  let html = "";
  workout.forEach(function (item) {
    html += '<div class="workout-row card' + (item.done ? ' is-done' : '') + '" data-uid="' + escapeHTML(item.uid) + '">' +
      '<label class="check"><input type="checkbox" data-field="done"' + (item.done ? ' checked' : '') + ' aria-label="Mark ' + escapeHTML(item.name) + ' as completed"></label>' +
      '<div class="workout-name"><strong>' + escapeHTML(item.name) + '</strong>' +
      '<span class="muted">' + escapeHTML([item.bodyPart, item.equipment].filter(Boolean).join(" / ")) + '</span></div>' +
      '<label>Sets<input type="number" min="1" max="20" data-field="sets" value="' + escapeHTML(item.sets) + '"></label>' +
      '<label>Reps<input type="number" min="1" max="200" data-field="reps" value="' + escapeHTML(item.reps) + '"></label>' +
      '<label>Weight (kg)<input type="number" min="0" max="500" step="0.5" data-field="weight" value="' + escapeHTML(item.weight) + '" placeholder="optional"></label>' +
      '<button type="button" class="btn btn-small btn-danger" data-remove>Remove</button>' +
      '</div>';
  });
  workoutList.innerHTML = html;
}

function renderWorkoutHistory() {
  const history = getHistory().slice().reverse().slice(0, 8);
  if (history.length === 0) {
    workoutHistoryBox.innerHTML = '<p>No finished workouts yet.</p>';
    return;
  }
  let items = "";
  history.forEach(function (entry) {
    items += '<li><span>' + escapeHTML(entry.completed + " of " + entry.total + " exercises") + '</span><span class="muted">' + escapeHTML(formatDate(entry.date)) + '</span></li>';
  });
  workoutHistoryBox.innerHTML = '<ul class="activity-list">' + items + '</ul>';
}

/* ---------- Events (one listener for the whole list) ---------- */

// Typing in sets / reps / weight, or ticking the box
workoutList.addEventListener("change", function (event) {
  const row = event.target.closest("[data-uid]");
  if (!row) { return; }

  const workout = getWorkout();
  const item = workout.find(function (w) { return w.uid === row.dataset.uid; });
  const field = event.target.dataset.field;
  if (!item || !field) { return; }

  if (field === "done") {
    item.done = event.target.checked;
  } else {
    item[field] = event.target.value;
  }
  saveWorkout(workout);

  // Redraw only when the tick changes (to update the counter and strike-through)
  if (field === "done") { renderWorkout(); }
});

// Remove button
workoutList.addEventListener("click", function (event) {
  if (!event.target.matches("[data-remove]")) { return; }
  const uid = event.target.closest("[data-uid]").dataset.uid;
  saveWorkout(getWorkout().filter(function (w) { return w.uid !== uid; }));
  renderWorkout();
});

// Finish workout: save it to history and start fresh
finishButton.addEventListener("click", function () {
  const workout = getWorkout();
  const completed = workout.filter(function (item) { return item.done; });
  if (completed.length === 0) { return; }

  addHistoryEntry({
    date: new Date().toISOString(),
    completed: completed.length,
    total: workout.length,
    exercises: completed.map(function (item) { return item.name; })
  });
  addActivity("Finished a workout (" + completed.length + " exercises)");
  saveWorkout([]);
  showToast("Workout saved. Nice work!");
  renderWorkout();
  renderWorkoutHistory();
});

renderWorkout();
renderWorkoutHistory();
