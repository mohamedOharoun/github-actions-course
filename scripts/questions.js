// Makes every <form class="question"> interactive.
// The right option's input has data-correct. A wrong option's label can have
// data-why, a hint shown when it is chosen. Without this script, the question
// can still be read and its answer opened.
for (const form of document.querySelectorAll("form.question")) {
  const options = [...form.querySelectorAll(".option")];
  const answer = form.querySelector("details");
  const right = form.querySelector("[data-correct]").closest(".option");

  const button = document.createElement("button");
  button.textContent = "Check";
  const feedback = document.createElement("p");
  feedback.className = "feedback";
  feedback.setAttribute("role", "status");
  answer.before(button, feedback);

  let finished = false;

  function finish(message) {
    finished = true;
    right.classList.add("right");
    for (const option of options) option.querySelector("input").disabled = true;
    feedback.textContent = message;
    button.textContent = "Try again";
    answer.open = true;
  }

  function restart() {
    form.reset();
    for (const option of options) {
      option.classList.remove("right", "wrong");
      option.querySelector("input").disabled = false;
    }
    feedback.textContent = "";
    button.textContent = "Check";
    answer.open = false;
    finished = false;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (finished) return restart();

    const chosen = options.find((option) => option.querySelector("input").checked);
    if (!chosen) {
      feedback.textContent = "Choose an option first.";
    } else if (chosen === right) {
      finish("That's right.");
    } else {
      chosen.classList.add("wrong");
      feedback.textContent = `${chosen.dataset.why ?? "Not quite."} Choose another option.`;
    }
  });

  // Opening the answer early ends the attempt and marks the right option.
  answer.addEventListener("toggle", () => {
    if (answer.open && !finished) finish("The right option is marked above.");
  });

  restart(); // Firefox keeps old choices after a reload.
}
