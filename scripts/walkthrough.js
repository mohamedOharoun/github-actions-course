// Lets a walkthrough settle into place. When a downward scroll ends close to
// the top of one, the page glides until the section sits at its resting
// position (scroll-margin-top in course.css). It acts only on the way in: it
// never pulls back someone who is already reading, or who scrolls up.
{
  const reach = 160; // how close, in pixels, a scroll must end
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let from = scrollY;
  let pause;

  // A scroll counts as finished after a short pause. The scrollend event would
  // be more direct, but Firefox did not send it after a wheel scroll when tested.
  addEventListener("scroll", () => {
    clearTimeout(pause);
    pause = setTimeout(settle, 140);
  }, { passive: true });

  function settle() {
    const start = from;
    from = scrollY;
    if (calm.matches || scrollY <= start) return;

    for (const section of document.querySelectorAll(".walkthrough")) {
      const style = getComputedStyle(section);
      if (style.display !== "grid") continue; // narrow window: nothing to place

      const rest = scrollY + section.getBoundingClientRect().top - parseFloat(style.scrollMarginTop);
      const distance = Math.abs(rest - scrollY);
      if (start < rest - 1 && distance > 1 && distance <= reach) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }
}
