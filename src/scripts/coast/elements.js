export const q = (selector) => document.querySelector(selector);
export const all = (selector) => [...document.querySelectorAll(selector)];
export const reduce = matchMedia("(prefers-reduced-motion: reduce)");
