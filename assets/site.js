// Dark mode button
var root = document.documentElement;
var themeButton = document.querySelector(".theme-toggle");

function labelThemeButton() {
  themeButton.setAttribute("aria-label", root.dataset.theme === "dark" ? "switch to light mode" : "switch to dark mode");
}

themeButton.addEventListener("click", function () {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
  labelThemeButton();
});
labelThemeButton();

// "abstract" buttons on the research page
document.querySelectorAll(".abstract-toggle").forEach(function (button) {
  button.addEventListener("click", function () {
    var open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", open);
    document.getElementById(button.getAttribute("aria-controls")).classList.toggle("open", open);
  });
});
