// ==========================================================
// page4.js — features of page4.html (Library & Help)
// Uses getFavorites(), FAVORITES_KEY and updateFavoritesBadge()
// from common.js
// ==========================================================


// MEMBER 4: FEATURE — CARDS FROM THE SERVER (GET /api/resources)
// Loads the resources from the database with fetch. While waiting
// the page shows "Loading…". If the server does not answer or
// returns an error, the visitor sees an error message.
const resourceList = document.querySelector("#resource-list");
const loadStatus = document.querySelector("#load-status");
const savedCounter = document.querySelector("#saved-count");

const typeIcons = {
  "E-book": "📘",
  "Video course": "🎬",
  "Database": "🗄️",
  "Guide": "🧭",
  "Podcast": "🎧",
  "Template": "📝"
};

let resources = [];

async function loadResources() {
  loadStatus.textContent = "Loading…";

  try {
    const response = await fetch("/api/resources");

    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    resources = await response.json();
    removeDeletedFavorites();
    renderResources();
  } catch (error) {
    loadStatus.textContent = "Could not load the library. Please try again later.";
    loadStatus.classList.add("error");
  }
}

function createResourceRow(resource, isFavorite) {
  const row = document.createElement("li");
  row.className = "resource-row";
  row.classList.toggle("is-favorite", isFavorite);

  const icon = document.createElement("span");
  icon.className = "resource-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = typeIcons[resource.type] || "📄";

  const info = document.createElement("div");
  info.className = "resource-info";

  const type = document.createElement("span");
  type.className = "resource-type";
  type.textContent = `${resource.type} · ${resource.author}`;

  const title = document.createElement("h2");
  title.textContent = resource.title;

  const description = document.createElement("p");
  description.textContent = resource.description;

  info.append(type, title, description);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "fav-btn";
  button.classList.toggle("active", isFavorite);
  button.setAttribute("aria-pressed", String(isFavorite));
  button.textContent = isFavorite ? "★ Saved" : "☆ Save";
  button.addEventListener("click", () => toggleFavorite(resource.id));

  row.append(icon, info, button);
  return row;
}

function renderResources() {
  const favorites = getFavorites();
  const visible = getVisibleResources();
  resourceList.textContent = "";

  visible.forEach((resource) => {
    const isFavorite = favorites.includes(resource.id);
    resourceList.appendChild(createResourceRow(resource, isFavorite));
  });

  savedCounter.textContent = String(favorites.length);
  loadStatus.textContent = visible.length > 0
    ? `Showing ${visible.length} of ${resources.length} resources`
    : "Nothing found. Try another word or choose \"All\".";
}
// END MEMBER 4: FEATURE — CARDS FROM THE SERVER (GET /api/resources)


// MEMBER 4: FEATURE — SEARCH AND FILTER
// The search field looks in the title, author and description.
// The buttons filter by type. Both work together on the array
// that is already loaded, so no new request is sent.
const searchInput = document.querySelector("#resource-search");
const filterButtons = document.querySelectorAll(".filter-btn");
let activeType = "all";

function getVisibleResources() {
  const query = searchInput.value.trim().toLowerCase();

  return resources.filter((resource) => {
    const matchesType = activeType === "all" || resource.type === activeType;
    const text = `${resource.title} ${resource.author} ${resource.description}`.toLowerCase();
    return matchesType && text.includes(query);
  });
}

function setActiveType(clickedButton) {
  activeType = clickedButton.dataset.type;

  filterButtons.forEach((button) => {
    const isActive = button === clickedButton;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  updateList();
}

function updateList() {
  if (resources.length > 0) {
    renderResources();
  }
}

searchInput.addEventListener("input", updateList);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setActiveType(button));
});
// END MEMBER 4: FEATURE — SEARCH AND FILTER


// MEMBER 4: FEATURE — FAVORITES WITH LOCALSTORAGE
// The "☆ Save" button adds the resource id to favorites, "★ Saved"
// removes it. The list of ids is stored in localStorage as a JSON
// string, so favorites stay after reload.
function saveFavorites(favoriteIds) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds));
}

function toggleFavorite(resourceId) {
  const favorites = getFavorites();
  let updated;

  if (favorites.includes(resourceId)) {
    updated = favorites.filter((id) => id !== resourceId);
  } else {
    updated = [...favorites, resourceId];
  }

  saveFavorites(updated);
  renderResources();
  updateFavoritesBadge();
}

function removeDeletedFavorites() {
  const existingIds = resources.map((resource) => resource.id);
  saveFavorites(getFavorites().filter((id) => existingIds.includes(id)));
  updateFavoritesBadge();
}
// END MEMBER 4: FEATURE — FAVORITES WITH LOCALSTORAGE


// MEMBER 4: FEATURE — ACCORDION / FAQ
// A click on a question opens its answer and closes the others.
// A second click on the same question closes it.
const faqItems = document.querySelectorAll(".faq-item");

function closeAllFaqItems() {
  faqItems.forEach((item) => {
    item.classList.remove("open");
    item.querySelector(".faq-question").setAttribute("aria-expanded", "false");
  });
}

function toggleFaqItem(item) {
  const wasOpen = item.classList.contains("open");
  closeAllFaqItems();

  if (!wasOpen) {
    item.classList.add("open");
    item.querySelector(".faq-question").setAttribute("aria-expanded", "true");
  }
}

faqItems.forEach((item) => {
  const question = item.querySelector(".faq-question");
  question.addEventListener("click", () => toggleFaqItem(item));
});
// END MEMBER 4: FEATURE — ACCORDION / FAQ


loadResources();
