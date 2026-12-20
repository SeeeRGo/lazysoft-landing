const root = document.documentElement;
const modes = document.querySelectorAll<HTMLButtonElement>("[data-mode]");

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
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.target instanceof HTMLSelectElement) return;
  if (e.key === "1" || e.key === "2") selectMode(e.key === "1" ? "pixel" : "hybrid");
});

// Fetch the lower-page illustrations only when the visitor approaches them.
const artwork = document.querySelectorAll(".anchorage, .options, .studio-shore");
if (artwork.length && "IntersectionObserver" in window) {
  const approach = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("near");
      approach.unobserve(entry.target);
    }
  }, {rootMargin: "500px"});
  artwork.forEach(element => approach.observe(element));
} else {
  artwork.forEach(element => element.classList.add("near"));
}
