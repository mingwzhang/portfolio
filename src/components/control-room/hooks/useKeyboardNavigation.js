// Left and right arrow keys turn the ring, unless something else is using them.
import { useEffect } from "react";

const OWN_ARROW_KEYS =
  "input, textarea, select, video, [contenteditable='true'], [role='tab'], [role='slider'], .skill-row";
const OPEN_DIALOG = "[aria-modal='true']";

export const dialogIsOpen = () =>
  [...document.querySelectorAll(OPEN_DIALOG)].some((dialog) => !dialog.closest("[inert]"));

export default function useKeyboardNavigation(step, enabled) {
  useEffect(() => {
    if (!enabled) return undefined;
    const handle = (event) => {
      const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      // Alt + arrow is the browser's back and forward.
      if (!direction || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return;
      if (event.target.closest?.(OWN_ARROW_KEYS) || dialogIsOpen()) return;
      event.preventDefault();
      step(direction);
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [step, enabled]);
}
