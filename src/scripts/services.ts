const root = document.documentElement;
const modes = document.querySelectorAll<HTMLButtonElement>("[data-mode]");
const menu = document.querySelector<HTMLDetailsElement>(".menu")!;

function choose(look: string) {
  root.dataset.landscape = look;
  for (const button of modes) {
    button.setAttribute("aria-pressed", String(button.dataset.mode === look));
  }
}
function selectMode(look: string) {
  if (root.dataset.landscape === look) return;
  choose(look);
  try { localStorage.setItem("lazysoft.landscape", look); } catch {}
}
choose(root.dataset.landscape || "pixel");
for (const button of modes) button.onclick = () => selectMode(button.dataset.mode!);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.open) {
    menu.open = false;
    menu.querySelector("summary")?.focus();
  }
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
  if (e.key === "1" || e.key === "2") selectMode(e.key === "1" ? "pixel" : "hybrid");
});
document.addEventListener("click", (e) => {
  if (e.target instanceof Element && !e.target.closest(".menu summary")) menu.open = false;
});
document.addEventListener("focusin", (e) => {
  if (e.target instanceof Node && !menu.contains(e.target)) menu.open = false;
});
window.addEventListener("pageshow", () => {
  try {
    const saved = localStorage.getItem("lazysoft.landscape");
    if (saved === "pixel" || saved === "hybrid") choose(saved);
  } catch {}
});

// The lighthouse is below all of the content. Load only the current illustration.
const shore = document.querySelector<HTMLElement>(".anchorage")!;
if ("IntersectionObserver" in window) {
  const approach = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      shore.classList.add("near");
      approach.disconnect();
    }
  }, {rootMargin: "500px"});
  approach.observe(shore);
} else {
  shore.classList.add("near");
}
