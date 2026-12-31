// Keeps the address bar (#section) and the browser's back and forward buttons in step.
import { useEffect } from "react";

export function panelIdFromAddress(panels) {
  const name = window.location.hash.slice(1);
  const panel = panels.find((entry) => entry.id === name || entry.anchors?.includes(name));
  return panel ? panel.id : "home";
}

// A refresh starts the visit over, with the card. Only for an address the site
// wrote itself: a section link that was followed or typed keeps opening its section.
export function restartOnReload() {
  const [visit] = window.performance?.getEntriesByType?.("navigation") || [];
  if (visit?.type !== "reload" || !window.history.state?.fromSite) return;
  window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
}

// "view" is a panel id, or "home" while the Developer ID card is open.
export default function usePanelHistory(panels, view, show) {
  // Each panel keeps its own scroll position; the browser must not restore one for the page.
  useEffect(() => {
    window.history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    if (panelIdFromAddress(panels) === view) return;
    const hash = view === "home" ? "" : `#${view}`;
    window.history.pushState({ fromSite: true }, "", `${window.location.pathname}${window.location.search}${hash}`);
  }, [panels, view]);

  useEffect(() => {
    const follow = () => show(panelIdFromAddress(panels));
    window.addEventListener("popstate", follow);
    return () => window.removeEventListener("popstate", follow);
  }, [panels, show]);
}
