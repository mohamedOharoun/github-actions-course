// Adds the light/dark button. Load it in <head>, so that a saved choice
// applies before the page is drawn. Pages are light until dark is chosen.
{
  const root = document.documentElement;
  root.dataset.theme = localStorage.getItem("course-theme") ?? "light";

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "theme-button";

    const other = () => (root.dataset.theme === "dark" ? "light" : "dark");
    const label = () => {
      button.textContent = other() === "dark" ? "Dark" : "Light";
      button.setAttribute("aria-label", `${button.textContent} theme`);
    };
    button.addEventListener("click", () => {
      root.dataset.theme = other();
      localStorage.setItem("course-theme", root.dataset.theme);
      label();
    });

    label();
    document.body.prepend(button);
  });
}
