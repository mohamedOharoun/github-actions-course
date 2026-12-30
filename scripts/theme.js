// Adds the light/dark button and the language switcher. Load it in <head>,
// so that a saved theme choice applies before the page is drawn.
{
  const root = document.documentElement;
  root.dataset.theme = localStorage.getItem("course-theme") ?? "light";

  const isEs = root.lang.toLowerCase().startsWith("es");
  const text = isEs
    ? {
        dark: "Oscuro",
        light: "Claro",
        darkAria: "Tema oscuro",
        lightAria: "Tema claro",
        langAria: "Idioma",
        langTitle: "Cambiar idioma",
      }
    : {
        dark: "Dark",
        light: "Light",
        darkAria: "Dark theme",
        lightAria: "Light theme",
        langAria: "Language",
        langTitle: "Change language",
      };

  // Lesson files that have a Spanish translation in es/lessons/.
  const translatedLessons = new Set([
    "day-01.html",
    "day-02.html",
    "day-03.html",
    "day-04.html",
  ]);

  document.addEventListener("DOMContentLoaded", () => {
    const controls = document.createElement("div");
    controls.className = "page-controls";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "theme-button";
    button.innerHTML =
      '<svg viewBox="0 0 16 16" aria-hidden="true">' +
      '<path d="M8 1.5A6.5 6.5 0 0 0 8 14.5Z" fill="currentColor"/>' +
      '<circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
      "</svg><span></span>";
    const buttonLabel = button.querySelector("span");

    const other = () => (root.dataset.theme === "dark" ? "light" : "dark");
    const label = () => {
      const next = other();
      buttonLabel.textContent = next === "dark" ? text.dark : text.light;
      button.setAttribute("aria-label", next === "dark" ? text.darkAria : text.lightAria);
    };
    button.addEventListener("click", () => {
      root.dataset.theme = other();
      localStorage.setItem("course-theme", root.dataset.theme);
      label();
    });

    label();
    controls.append(button);

    // Build the EN / ES switcher on the plan and lesson pages.
    const lesson = location.pathname.match(/\/lessons\/([^/]+\.html)$/)?.[1];
    const isPlan = document.body.classList.contains("plan");
    if (isPlan || lesson) {
      const targets = isEs
        ? {
            en: lesson ? `../../lessons/${lesson}` : "../index.html",
            es: "#",
          }
        : {
            en: "#",
            es: lesson
              ? translatedLessons.has(lesson)
                ? `../es/lessons/${lesson}`
                : "../es/index.html"
              : "es/index.html",
          };

      const langCard = document.createElement("div");
      langCard.className = "lang-card";
      langCard.innerHTML = `
        <button type="button" class="lang-button" aria-expanded="false"></button>
        <div class="lang-fold"><div>
          <div class="lang-panel" role="menu">
            <a role="menuitem" lang="en" hreflang="en" title="English">EN</a>
            <a role="menuitem" lang="es" hreflang="es" title="Español">ES</a>
          </div>
        </div></div>`;

      const langButton = langCard.querySelector(".lang-button");
      langButton.textContent = isEs ? "ES" : "EN";
      langButton.title = text.langTitle;
      langButton.setAttribute("aria-label", text.langAria);

      const langPanel = langCard.querySelector(".lang-panel");
      langPanel.inert = true;

      const [enLink, esLink] = langCard.querySelectorAll("a");
      enLink.href = targets.en;
      esLink.href = targets.es;
      (isEs ? esLink : enLink).setAttribute("aria-current", "true");

      let open = false;
      const setOpen = (next) => {
        open = next;
        langCard.classList.toggle("open", open);
        langButton.setAttribute("aria-expanded", open);
        langPanel.inert = !open;
      };

      langButton.addEventListener("click", () => setOpen(!open));
      for (const link of [enLink, esLink]) {
        link.addEventListener("click", (event) => {
          if (link.hasAttribute("aria-current")) {
            event.preventDefault();
            setOpen(false);
            return;
          }
          // Preserve the section anchor when switching between matching lesson pages.
          if (location.hash && !link.getAttribute("href").endsWith("index.html")) {
            event.preventDefault();
            location.href = `${link.getAttribute("href")}${location.hash}`;
          }
        });
      }
      document.addEventListener("click", (event) => {
        if (open && !langCard.contains(event.target)) setOpen(false);
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          langButton.focus({ preventScroll: true });
        }
      });

      controls.append(langCard);
      requestAnimationFrame(() => requestAnimationFrame(() => langCard.classList.add("ready")));
    }

    document.body.prepend(controls);
  });
}
