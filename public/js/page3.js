// ==========================================================
// page3.js — features of page3.html (Requests)
// ==========================================================


// MEMBER 3: FEATURE — FORM VALIDATION
// Checks the request form. Field colours:
//   blue  — the field is focused and has not been checked yet,
//   red   — the value is wrong (a message appears under the field),
//   green — the value is correct.
// A field is checked when the student leaves it (blur) and on submit;
// after the first check it is re-checked live while typing.
// On submit the page does not reload (preventDefault). When everything
// is correct, the data goes to the server (see SAVING THE FORM below).
const requestForm = document.querySelector("#request-form");
const submitButton = requestForm.querySelector("button[type='submit']");
const successMessage = document.querySelector("#form-success");
const failMessage = document.querySelector("#form-fail");

const nameInput = document.querySelector("#full-name");
const studentIdInput = document.querySelector("#student-id");
const emailInput = document.querySelector("#email");
const typeSelect = document.querySelector("#request-type");
const dateInput = document.querySelector("#preferred-date");
const messageInput = document.querySelector("#message");

const allFields = [nameInput, studentIdInput, emailInput, typeSelect, dateInput, messageInput];

const namePattern = /^[\p{L}\s'-]+$/u;
const studentIdPattern = /^\d{9}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isEmpty(value) {
  return value.trim() === "";
}

// today's date as "YYYY-MM-DD" in local time
function getTodayString() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

function isWeekend(dateString) {
  const day = new Date(`${dateString}T00:00:00`).getDay();
  return day === 0 || day === 6;
}

// returns the error text for one field, or "" when the value is correct
function getFieldError(field) {
  const value = field.value.trim();

  if (field === nameInput) {
    if (isEmpty(value)) {
      return "Please enter your full name.";
    }
    if (value.length < 3 || !namePattern.test(value)) {
      return "Use at least 3 letters, without numbers.";
    }
  }

  if (field === studentIdInput) {
    if (isEmpty(value)) {
      return "Please enter your student ID.";
    }
    if (!studentIdPattern.test(value)) {
      return "Student ID must contain exactly 9 digits.";
    }
  }

  if (field === emailInput) {
    if (isEmpty(value)) {
      return "Please enter your email.";
    }
    if (!emailPattern.test(value)) {
      return "Enter an email like name@mail.kz.";
    }
  }

  if (field === typeSelect && value === "") {
    return "Please choose a request type.";
  }

  if (field === dateInput) {
    if (value === "") {
      return "Please choose a date.";
    }
    if (value < getTodayString()) {
      return "Choose a date from today on.";
    }
    if (isWeekend(value)) {
      return "The dean's office is closed on weekends.";
    }
  }

  if (field === messageInput) {
    if (isEmpty(value)) {
      return "Please describe your request.";
    }
    if (value.length < 20) {
      return "Write at least 20 characters.";
    }
  }

  return "";
}

function showError(field, message) {
  const errorBox = document.querySelector(`#${field.id}-error`);
  errorBox.textContent = message;
  field.classList.remove("valid");
  field.classList.add("invalid");
  field.setAttribute("aria-invalid", "true");
}

function showValid(field) {
  const errorBox = document.querySelector(`#${field.id}-error`);
  errorBox.textContent = "";
  field.classList.remove("invalid");
  field.classList.add("valid");
  field.removeAttribute("aria-invalid");
}

function resetFieldState(field) {
  const errorBox = document.querySelector(`#${field.id}-error`);
  errorBox.textContent = "";
  field.classList.remove("invalid", "valid");
  field.removeAttribute("aria-invalid");
}

// checks one field, paints it red or green, returns true when correct
function checkField(field) {
  const message = getFieldError(field);
  if (message === "") {
    showValid(field);
    return true;
  }
  showError(field, message);
  return false;
}

function validateForm() {
  let isValid = true;
  allFields.forEach((field) => {
    if (!checkField(field)) {
      isValid = false;
    }
  });
  return isValid;
}

allFields.forEach((field) => {
  // leaving the field: check it (red or green)
  field.addEventListener("blur", () => checkField(field));

  // typing: if the field was already checked, update its colour live
  field.addEventListener("input", () => {
    const wasChecked = field.classList.contains("valid") || field.classList.contains("invalid");
    if (wasChecked) {
      checkField(field);
    }
  });
});

// the calendar does not offer past days
dateInput.setAttribute("min", getTodayString());
// END MEMBER 3: FEATURE — FORM VALIDATION


// MEMBER 3: FEATURE — SAVING THE FORM (POST /api/requests)
// Sends the checked form to the server as JSON. The server checks
// the data again and saves it to the database. The student sees a
// success message, or the error message that came from the server.
function getFormData() {
  return {
    fullName: nameInput.value.trim(),
    studentId: studentIdInput.value.trim(),
    email: emailInput.value.trim(),
    requestType: typeSelect.value,
    preferredDate: dateInput.value,
    message: messageInput.value.trim()
  };
}

function showSuccess() {
  const firstName = nameInput.value.trim().split(" ")[0];
  const requestType = typeSelect.options[typeSelect.selectedIndex].text;
  successMessage.textContent = `Thank you, ${firstName}! Your request "${requestType}" was sent. The dean's office will answer within 3 working days.`;
  successMessage.classList.remove("hidden");
}

function showFail(text) {
  failMessage.textContent = text;
  failMessage.classList.remove("hidden");
}

async function handleFormSubmit(event) {
  event.preventDefault();
  successMessage.classList.add("hidden");
  failMessage.classList.add("hidden");

  if (!validateForm()) {
    return;
  }

  submitButton.disabled = true;

  try {
    const response = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(getFormData())
    });
    const result = await response.json();

    if (!response.ok) {
      showFail(result.error);
      return;
    }

    showSuccess();
    requestForm.reset();
    allFields.forEach(resetFieldState);
    updateCharCounter();
  } catch (error) {
    showFail("The server does not answer. Please try again later.");
  } finally {
    submitButton.disabled = false;
  }
}

requestForm.addEventListener("submit", handleFormSubmit);
// END MEMBER 3: FEATURE — SAVING THE FORM (POST /api/requests)


// MEMBER 3: FEATURE — CHARACTER COUNTER
// Shows "35 / 300" under the message field while typing.
// Turns orange near the limit and red when the limit is reached.
const charCounter = document.querySelector("#char-counter");
const MAX_CHARS = Number(messageInput.getAttribute("maxlength"));
const WARNING_LEFT = 50;

function updateCharCounter() {
  const length = messageInput.value.length;
  const left = MAX_CHARS - length;

  if (left === 0) {
    charCounter.textContent = `${length} / ${MAX_CHARS} · limit reached`;
  } else if (left <= WARNING_LEFT) {
    charCounter.textContent = `${length} / ${MAX_CHARS} · ${left} left`;
  } else {
    charCounter.textContent = `${length} / ${MAX_CHARS}`;
  }

  charCounter.classList.toggle("warning", left <= WARNING_LEFT && left > 0);
  charCounter.classList.toggle("limit", left === 0);
}

messageInput.addEventListener("input", updateCharCounter);
updateCharCounter();
// END MEMBER 3: FEATURE — CHARACTER COUNTER
