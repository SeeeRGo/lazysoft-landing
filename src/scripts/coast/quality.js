import { q, reduce } from "./elements.js";
// The same three stages drive both sets of illustrations and the magnifier.
(() => {
  const main = q("#quality"),
    glass = main.querySelector(".glass");
  const buttons = [...main.querySelectorAll(".step button")];
  const rotation = main.querySelector(".rotation");
  const stepDuration = 120_000;
  let visible = true;
  let paused;
  let timer;
  const cues = [
    [
      "Рассмотреть",
      "Рассмотреть обрыв и узнать причину",
      "M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M6 10h8M10 6v8",
    ],
    ["Проверить", "Показать исправление и проверку", "M3 12l6 6L21 5"],
    ["Сначала", "Показать исходную проблему", "M4 10a8 8 0 1 1 1 7M4 3v7h7"],
  ];
  function schedule() {
    clearTimeout(timer);
    if (visible && !document.hidden && !paused) {
      timer = setTimeout(next, stepDuration);
    }
  }
  function setPaused(value) {
    paused = value;
    rotation.title = paused ? "Включить смену шагов" : "Приостановить смену шагов";
    rotation.setAttribute("aria-label", rotation.title);
    const icon = paused ? "M7 4v16l13-8z" : "M6 4h4v16H6zM14 4h4v16h-4z";
    rotation.querySelector("path").setAttribute("d", icon);
    main.querySelector(".steps").setAttribute("aria-live", paused ? "polite" : "off");
    schedule();
  }
  function next() {
    show((Number(main.dataset.phase) + 1) % buttons.length);
  }
  function show(i) {
    main.dataset.phase = i;
    buttons.forEach((b, j) => {
      b.setAttribute("aria-expanded", i === j);
      b.nextElementSibling.hidden = i !== j;
    });
    const [text, label, icon] = cues[i];
    glass.setAttribute("aria-label", label);
    glass.querySelector(".tag span").textContent = text;
    glass.querySelector("path").setAttribute("d", icon);
    schedule();
  }
  glass.onclick = next;
  buttons.forEach((b, i) => {
    b.onclick = () => show(i);
    b.onkeydown = (e) => {
      if (!["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      const direction = ["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1;
      const n = (i + direction + buttons.length) % buttons.length;
      show(n);
      buttons[n].focus({ preventScroll: true });
    };
  });
  if ("IntersectionObserver" in window) {
    visible = false;
    new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      schedule();
    }).observe(main);
  }
  document.addEventListener("visibilitychange", schedule);
  reduce.addEventListener("change", () => setPaused(reduce.matches));
  rotation.onclick = () => setPaused(!paused);
  setPaused(reduce.matches);
  rotation.hidden = false;
  show(0);
})();
