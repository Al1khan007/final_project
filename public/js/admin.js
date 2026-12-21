// ==========================================================
// admin.js — features of admin.html
// ==========================================================


// MEMBER 1: FEATURE — VISITOR SUBMISSIONS (GET /api/requests)
// Shows everything students sent with the form, newest first.
const submissionList = document.querySelector("#submission-list");
const submissionStatus = document.querySelector("#submission-status");

const requestTypes = {
  certificate: "Certificate of study",
  transcript: "Transcript of grades",
  retake: "Exam retake",
  leave: "Academic leave",
  meeting: "Meeting with the dean"
};

function createTextElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function createSubmissionCard(request) {
  const card = document.createElement("article");
  card.className = "submission-card";

  const sentAt = new Date(request.created_at).toLocaleString("en-GB");

  card.append(
    createTextElement("span", "news-tag", requestTypes[request.request_type]),
    createTextElement("h3", "", request.full_name),
    createTextElement("p", "submission-info", `ID ${request.student_id} · ${request.email}`),
    createTextElement("p", "", request.message),
    createTextElement("p", "submission-info", `Visit: ${request.preferred_date} · Sent: ${sentAt}`)
  );
  return card;
}

async function loadSubmissions() {
  submissionStatus.textContent = "Loading…";

  try {
    const response = await fetch("/api/requests");
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    const requests = await response.json();
    submissionList.textContent = "";
    requests.forEach((request) => {
      submissionList.appendChild(createSubmissionCard(request));
    });
    submissionStatus.textContent = `Submissions: ${requests.length}`;
  } catch (error) {
    submissionStatus.textContent = "Could not load the submissions.";
  }
}
// END MEMBER 1: FEATURE — VISITOR SUBMISSIONS (GET /api/requests)


// MEMBER 1: FEATURE — RESOURCE LIST AND DELETE (DELETE /api/resources/:id)
// Every resource has a Delete button. After 204 the list is loaded again.
const adminList = document.querySelector("#admin-list");
const adminStatus = document.querySelector("#admin-status");

function createAdminRow(resource) {
  const row = document.createElement("li");
  row.className = "admin-row";

  const info = document.createElement("div");
  info.append(
    createTextElement("strong", "", resource.title),
    createTextElement("span", "", `${resource.type} · ${resource.author}`)
  );

  const button = createTextElement("button", "delete-btn", "Delete");
  button.type = "button";
  button.setAttribute("aria-label", `Delete ${resource.title}`);
  button.addEventListener("click", () => deleteResource(resource));

  row.append(info, button);
  return row;
}

async function loadAdminResources() {
  adminStatus.textContent = "Loading…";

  try {
    const response = await fetch("/api/resources");
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    const resources = await response.json();
    adminList.textContent = "";
    resources.forEach((resource) => {
      adminList.appendChild(createAdminRow(resource));
    });
    adminStatus.textContent = `Resources: ${resources.length}`;
  } catch (error) {
    adminStatus.textContent = "Could not load the resources.";
  }
}

async function deleteResource(resource) {
  if (!confirm(`Delete "${resource.title}"?`)) {
    return;
  }

  try {
    const response = await fetch(`/api/resources/${resource.id}`, { method: "DELETE" });
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }
    await loadAdminResources();
  } catch (error) {
    adminStatus.textContent = "Could not delete the resource.";
  }
}
// END MEMBER 1: FEATURE — RESOURCE LIST AND DELETE (DELETE /api/resources/:id)


// MEMBER 1: FEATURE — ADD A RESOURCE (POST /api/resources)
// Sends the form to the server. The server checks the fields and
// answers 201 (saved) or 400 with a message, which is shown here.
const addForm = document.querySelector("#add-form");
const addMessage = document.querySelector("#add-message");

function showAddMessage(text, isError) {
  addMessage.textContent = text;
  addMessage.className = isError ? "fail-message" : "success-message";
}

async function handleAddSubmit(event) {
  event.preventDefault();

  const newResource = {
    title: document.querySelector("#new-title").value.trim(),
    type: document.querySelector("#new-type").value,
    author: document.querySelector("#new-author").value.trim(),
    description: document.querySelector("#new-description").value.trim()
  };

  try {
    const response = await fetch("/api/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newResource)
    });
    const result = await response.json();

    if (!response.ok) {
      showAddMessage(result.error, true);
      return;
    }

    showAddMessage(`"${result.title}" was added to the library.`, false);
    addForm.reset();
    await loadAdminResources();
  } catch (error) {
    showAddMessage("The server does not answer. Please try again later.", true);
  }
}

addForm.addEventListener("submit", handleAddSubmit);
// END MEMBER 1: FEATURE — ADD A RESOURCE (POST /api/resources)


loadSubmissions();
loadAdminResources();
