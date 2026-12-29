// Keeps the address bar (#section) and the browser's back and forward buttons in step.
import { useEffect } from "react";

export function panelIdFromAddress(panels) {
  const name = window.location.hash.slice(1);
  const panel = panels.find((entry) => entry.id === name || entry.anchors?.includes(name));
  return panel ? panel.id : "home";
}

export default function usePanelHistory(panels, activeId, show) {
  useEffect(() => {
    if (panelIdFromAddress(panels) === activeId) return;
    const hash = activeId === "home" ? "" : `#${activeId}`;
    window.history.pushState(null, "", `${window.location.pathname}${window.location.search}${hash}`);
  }, [panels, activeId]);

  useEffect(() => {
    const follow = () => show(panelIdFromAddress(panels));
    window.addEventListener("popstate", follow);
    return () => window.removeEventListener("popstate", follow);
  }, [panels, show]);
}
