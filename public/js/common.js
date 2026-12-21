// ==========================================================
// common.js — shared features, loaded on ALL pages
// ==========================================================


// MEMBER 1: FEATURE — BURGER MENU
// Opens and closes the navigation menu on phones.
// A click on any link inside the opened menu closes it.
const burgerButton = document.querySelector(".burger");
const mainNav = document.querySelector(".main-nav");

function toggleMenu() {
  const isOpen = mainNav.classList.toggle("open");
  burgerButton.classList.toggle("active", isOpen);
  burgerButton.setAttribute("aria-expanded", String(isOpen));
  burgerButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

function closeMenu() {
  mainNav.classList.remove("open");
  burgerButton.classList.remove("active");
  burgerButton.setAttribute("aria-expanded", "false");
  burgerButton.setAttribute("aria-label", "Open menu");
}

if (burgerButton && mainNav) {
  burgerButton.addEventListener("click", toggleMenu);

  const navLinks = mainNav.querySelectorAll("a");
  navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });
}
// END MEMBER 1: FEATURE — BURGER MENU


// MEMBER 2: FEATURE — DARK / LIGHT THEME
// Switches the whole website between a light and a dark theme
// by toggling the class "dark" on <body>. The choice is saved
// in localStorage, so it stays after reload and on every page.
const themeButton = document.querySelector(".theme-toggle");
const THEME_KEY = "qadam-theme";

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);

  if (themeButton) {
    themeButton.textContent = isDark ? "☀️" : "🌙";
    themeButton.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
  }
}

function toggleTheme() {
  const newTheme = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, newTheme);
  applyTheme(newTheme);
}

const savedTheme = localStorage.getItem(THEME_KEY);
applyTheme(savedTheme === "dark" ? "dark" : "light");

if (themeButton) {
  themeButton.addEventListener("click", toggleTheme);
}
// END MEMBER 2: FEATURE — DARK / LIGHT THEME


// MEMBER 2: FEATURE — SCROLL-TO-TOP
// Creates a round "↑" button. It appears after the visitor
// scrolls down 400px and smoothly scrolls the page back up.
const scrollTopButton = document.createElement("button");
scrollTopButton.type = "button";
scrollTopButton.className = "scroll-top";
scrollTopButton.textContent = "↑";
scrollTopButton.setAttribute("aria-label", "Scroll to top");
document.body.appendChild(scrollTopButton);

function updateScrollTopButton() {
  const isFarDown = window.scrollY > 400;
  scrollTopButton.classList.toggle("visible", isFarDown);
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

window.addEventListener("scroll", updateScrollTopButton);
scrollTopButton.addEventListener("click", scrollToTop);
updateScrollTopButton();
// END MEMBER 2: FEATURE — SCROLL-TO-TOP


// MEMBER 4: FEATURE — FAVORITES COUNTER IN HEADER
// Reads the saved favorites from localStorage and shows
// how many there are in the ♥ badge in the header of every page.
const FAVORITES_KEY = "qadam-favorites";

function getFavorites() {
  const saved = localStorage.getItem(FAVORITES_KEY);
  if (saved === null) {
    return [];
  }

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function updateFavoritesBadge() {
  const badge = document.querySelector(".fav-count");
  if (badge) {
    badge.textContent = String(getFavorites().length);
  }
}

updateFavoritesBadge();
// END MEMBER 4: FEATURE — FAVORITES COUNTER IN HEADER
