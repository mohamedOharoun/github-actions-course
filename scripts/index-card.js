// Adds the index: the parts of the page, listed in the left margin under a
// button that folds them away. In a narrow window it hides behind a tab at the
// bottom edge instead. It is built from the page's <h2> headings, so there is
// no list to maintain.
{
  const isEs = document.documentElement.lang.toLowerCase().startsWith("es");
  const text = isEs
    ? {
        tab: "Índice",
        navAria: "Partes de esta página",
        allDays: "Todos los días",
        fold: "Ocultar el índice",
        open: "Abrir el índice",
      }
    : {
        tab: "Index",
        navAria: "Parts of this page",
        allDays: "All days",
        fold: "Fold the index away",
        open: "Open the index",
      };

  const headings = [...document.querySelectorAll("h2")];
  const title = document.querySelector("h1").textContent.split(":")[0];

  const tab = document.createElement("button");
  tab.type = "button";
  tab.className = "index-tab";
  tab.textContent = text.tab;

  const card = document.createElement("nav");
  card.className = "index-card";
  card.setAttribute("aria-label", text.navAria);
  card.innerHTML = `
    <button type="button" class="index-button"></button>
    <div class="index-fold"><div>
      <div class="index-panel">
        <ol class="index-list"></ol>
        <a class="index-plan" href="../index.html">${text.allDays}</a>
      </div>
    </div></div>`;
  const button = card.querySelector(".index-button");
  button.textContent = title;
  const panel = card.querySelector(".index-panel");
  const list = card.querySelector("ol");

  const links = headings.map((heading, i) => {
    const [, number, text] = heading.textContent.match(/^(?:(\d+)\.\s*)?(.*)$/s);
    heading.id ||= number ? `part-${number}` : `section-${i + 1}`;
    const link = document.createElement("a");
    link.href = `#${heading.id}`;
    const mark = document.createElement("span");
    mark.className = "index-number";
    mark.textContent = number ?? "*";
    link.append(mark, text);
    const item = document.createElement("li");
    item.append(link);
    list.append(item);
    return link;
  });

  document.body.prepend(tab, card);
  // The headings got their ids just now, after the browser looked for them.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

  let wanted = localStorage.getItem("course-index") !== "folded";
  let blocked = false; // the open index would cover the text
  let peeking = false; // opened on top of the text, for a moment
  let open;

  // True when the open index would lie on the text column or on a
  // side-by-side section. --wide is its open width, in rem.
  function coversText() {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const right = card.offsetLeft + parseFloat(getComputedStyle(card).getPropertyValue("--wide")) * rem;
    const bottom = card.offsetTop + button.offsetHeight + panel.offsetHeight;
    if (right > headings[0].getBoundingClientRect().left - 8) return true;
    return [...document.querySelectorAll(".walkthrough")].some((section) => {
      const box = section.getBoundingClientRect();
      return box.left < right && box.top < bottom + 24 && box.bottom > 0;
    });
  }

  function show() {
    open = peeking || (wanted && !blocked);
    card.classList.toggle("open", open);
    card.classList.toggle("over", blocked);
    button.title = open ? text.fold : text.open;
    button.setAttribute("aria-expanded", open);
    panel.inert = !open;
  }

  function update() {
    blocked = coversText();
    if (!blocked) peeking = false;
    show();

    let current = -1;
    headings.forEach((heading, i) => {
      if (heading.getBoundingClientRect().top < innerHeight * 0.35) current = i;
    });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = links.length - 1;
    links.forEach((link, i) => {
      if (i !== current) return link.removeAttribute("aria-current");
      if (link.hasAttribute("aria-current")) return;
      link.setAttribute("aria-current", "true");
      list.scrollTop = link.offsetTop - list.clientHeight / 2;
    });
  }

  function toggle() {
    if (blocked) {
      peeking = !peeking;
    } else {
      wanted = !open;
      localStorage.setItem("course-index", wanted ? "open" : "folded");
    }
    show();
  }

  button.addEventListener("click", toggle);
  tab.addEventListener("click", () => {
    toggle();
    button.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && open && (peeking || card.contains(document.activeElement))) toggle();
  });
  // An index on top of the text folds away once it has been used.
  document.addEventListener("click", (event) => {
    if (peeking && !event.target.closest(".index-button, .index-tab")) toggle();
  });

  let waiting = false;
  const schedule = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; update(); });
  };
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  document.fonts.ready.then(update);
  update();
  // Only animate changes that come after the page has opened.
  requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add("ready")));
}
