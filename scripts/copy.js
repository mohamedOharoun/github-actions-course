// Adds a copy button to every code block: two sheets, then a tick or a cross.
const icons = {
  "Copy code": '<rect x="5.5" y="5.5" width="8" height="8" rx="1"/><path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2"/>',
  "Copied": '<path d="M3 8.5l3.5 3.5L13 4.5"/>',
  "Couldn't copy": '<path d="M4 4l8 8M12 4l-8 8"/>',
};

for (const pre of document.querySelectorAll("pre")) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy-button";
  const show = (state) => {
    button.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true">${icons[state]}</svg>`;
    button.title = state;
    button.setAttribute("aria-label", state);
  };
  show("Copy code");

  // The button sits outside <pre>, so it stays put when long code scrolls.
  const block = document.createElement("div");
  block.className = "code-block";
  pre.replaceWith(block);
  block.append(pre, button);

  let reset;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(codeOf(pre));
      show("Copied");
    } catch {
      show("Couldn't copy");
    }
    clearTimeout(reset);
    reset = setTimeout(() => show("Copy code"), 2000);
  });
}

// In a terminal session, where commands start with "$ ", only the commands
// are copied, without the "$ " and without their output.
function codeOf(pre) {
  const lines = [...pre.querySelectorAll(".line")].map((line) => line.textContent);
  const commands = lines.filter((line) => line.startsWith("$ "));
  const wanted = commands.length ? commands.map((line) => line.slice(2)) : lines;
  return wanted.join("\n") + "\n";
}
