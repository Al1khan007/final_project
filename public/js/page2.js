// ==========================================================
// page2.js — features of page2.html (Schedule)
// ==========================================================


// MEMBER 2: FEATURE — DAYS LEFT IN THE TIMELINE
// Every deadline has its date in data-deadline. The script counts
// the days from today and writes "Today", "In 5 days" or "Finished".
const deadlineLabels = document.querySelectorAll("[data-deadline]");
const MS_IN_DAY = 24 * 60 * 60 * 1000;

function getDaysLeft(dateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadline = new Date(`${dateString}T00:00:00`);
  return Math.round((deadline - today) / MS_IN_DAY);
}

function showDaysLeft(label) {
  const daysLeft = getDaysLeft(label.dataset.deadline);

  if (daysLeft < 0) {
    label.textContent = "Finished";
    label.classList.add("status-later");
  } else if (daysLeft === 0) {
    label.textContent = "Today";
    label.classList.add("status-urgent");
  } else {
    label.textContent = daysLeft === 1 ? "Tomorrow" : `In ${daysLeft} days`;
    label.classList.add(daysLeft <= 7 ? "status-soon" : "status-later");
  }
}

deadlineLabels.forEach(showDaysLeft);
// END MEMBER 2: FEATURE — DAYS LEFT IN THE TIMELINE
