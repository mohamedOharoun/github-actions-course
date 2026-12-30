// Makes every <form class="question"> interactive.
// The right option's input has data-correct. A wrong option's label can have
// data-why, a hint shown when it is chosen. Without this script, the question
// can still be read and its answer opened.
{
  const isEs = document.documentElement.lang.toLowerCase().startsWith("es");
  const text = isEs
    ? {
        check: "Comprobar",
        tryAgain: "Intentar de nuevo",
        chooseFirst: "Elige primero una opción.",
        right: "Correcto.",
        notQuite: "No del todo.",
        chooseAnother: "Elige otra opción.",
        markedAbove: "La opción correcta está marcada arriba.",
      }
    : {
        check: "Check",
        tryAgain: "Try again",
        chooseFirst: "Choose an option first.",
        right: "That's right.",
        notQuite: "Not quite.",
        chooseAnother: "Choose another option.",
        markedAbove: "The right option is marked above.",
      };

  for (const form of document.querySelectorAll("form.question")) {
    const options = [...form.querySelectorAll(".option")];
    const answer = form.querySelector("details");
    const right = form.querySelector("[data-correct]").closest(".option");

    const button = document.createElement("button");
    button.textContent = text.check;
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
      button.textContent = text.tryAgain;
      answer.open = true;
    }

    function restart() {
      form.reset();
      for (const option of options) {
        option.classList.remove("right", "wrong");
        option.querySelector("input").disabled = false;
      }
      feedback.textContent = "";
      button.textContent = text.check;
      answer.open = false;
      finished = false;
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (finished) return restart();

      const chosen = options.find((option) => option.querySelector("input").checked);
      if (!chosen) {
        feedback.textContent = text.chooseFirst;
      } else if (chosen === right) {
        finish(text.right);
      } else {
        chosen.classList.add("wrong");
        feedback.textContent = `${chosen.dataset.why ?? text.notQuite} ${text.chooseAnother}`;
      }
    });

    // Opening the answer early ends the attempt and marks the right option.
    answer.addEventListener("toggle", () => {
      if (answer.open && !finished) finish(text.markedAbove);
    });

    restart(); // Firefox keeps old choices after a reload.
  }
}
