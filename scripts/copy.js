// Adds a copy button to every code block: two sheets, then a tick or a cross.
{
  const isEs = document.documentElement.lang.toLowerCase().startsWith("es");
  const labels = isEs
    ? { copy: "Copiar código", copied: "Copiado", failed: "No se pudo copiar" }
    : { copy: "Copy code", copied: "Copied", failed: "Couldn't copy" };

  const icons = {
    copy: '<rect x="5.5" y="5.5" width="8" height="8" rx="1"/><path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2"/>',
    copied: '<path d="M3 8.5l3.5 3.5L13 4.5"/>',
    failed: '<path d="M4 4l8 8M12 4l-8 8"/>',
  };

  for (const pre of document.querySelectorAll("pre")) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-button";
    const show = (state) => {
      button.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true">${icons[state]}</svg>`;
      button.title = labels[state];
      button.setAttribute("aria-label", labels[state]);
    };
    show("copy");

    // The button sits outside <pre>, so it stays put when long code scrolls.
    const block = document.createElement("div");
    block.className = "code-block";
    pre.replaceWith(block);
    block.append(pre, button);

    let reset;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(codeOf(pre));
        show("copied");
      } catch {
        show("failed");
      }
      clearTimeout(reset);
      reset = setTimeout(() => show("copy"), 2000);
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
}
