import { q } from "./elements.js";
// The same three stages drive both sets of illustrations and the magnifier.
(() => {
  const main = q("#quality"),
    glass = main.querySelector(".glass");
  const buttons = [...main.querySelectorAll(".step button")];
  const cues = [
    [
      "Рассмотреть",
      "Рассмотреть обрыв и узнать причину",
      "M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M6 10h8M10 6v8",
    ],
    ["Проверить", "Показать исправление и проверку", "M3 12l6 6L21 5"],
    ["Сначала", "Показать исходную проблему", "M4 10a8 8 0 1 1 1 7M4 3v7h7"],
  ];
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
  }
  glass.onclick = () => show((Number(main.dataset.phase) + 1) % 3);
  buttons.forEach((b, i) => {
    b.onclick = () => show(i);
    b.onkeydown = (e) => {
      if (!["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      const n = (i + (["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : 2)) % 3;
      show(n);
      buttons[n].focus({ preventScroll: true });
    };
  });
  show(0);
})();
