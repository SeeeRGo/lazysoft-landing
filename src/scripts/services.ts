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
if (modes.length) {
  choose(root.dataset.landscape || "pixel");
  for (const button of modes) button.onclick = () => selectMode(button.dataset.mode!);
  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.defaultPrevented) return;
    if (e.target instanceof HTMLElement && (e.target.isContentEditable || e.target.matches("input, select, textarea"))) return;
    if (e.key === "1" || e.key === "2") selectMode(e.key === "1" ? "pixel" : "hybrid");
  });
}

// Fetch the lower-page illustrations only when the visitor approaches them.
const artwork = document.querySelectorAll(".anchorage, .options, .studio-shore, .next-guide, .night-scene");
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
