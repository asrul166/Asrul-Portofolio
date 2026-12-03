const EVENT = "app:showreel";

// Buka modal showreel dari mana saja (Hero, command palette, terminal).
export const openShowreel = () => window.dispatchEvent(new Event(EVENT));

export function onShowreel(handler) {
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
