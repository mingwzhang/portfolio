// The ring is fixed to the window, so the page itself does not scroll. This sends
// scrolling that starts anywhere else to the panel in front, as on an ordinary page:
// the wheel over the menu or a button, the up and down keys after using a control,
// and a finger that lands while the ring is still turning.
import { useEffect } from "react";
import { dialogIsOpen } from "./useKeyboardNavigation";

const LINE = 40; // px for an arrow key, or for a wheel that reports lines
const PAGE_SHARE = 0.875; // of the panel height, for Page Up, Page Down and Space
const OWN_KEYS = "input, textarea, select, video, [contenteditable='true'], [role='slider']";

// True when something between the target and the page can scroll up and down itself.
const hasOwnScrolling = (target) => {
  for (let node = target; node instanceof Element && node !== document.body; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(node).overflowY)) return true;
  }
  return false;
};

export default function useScrollForwarding(roomRef, getScroller, enabled) {
  useEffect(() => {
    const room = roomRef.current;
    if (!enabled || !room) return undefined;

    // The panel in front, unless the browser is already going to scroll it or something else.
    const panelFor = (target) => {
      const panel = getScroller();
      if (!panel || panel.contains(target) || dialogIsOpen() || hasOwnScrolling(target)) return null;
      return panel;
    };

    const wheel = (event) => {
      if (event.defaultPrevented || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const panel = panelFor(event.target);
      if (panel) panel.scrollTop += event.deltaY * (event.deltaMode === 1 ? LINE : 1);
    };

    const key = (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const space = event.key === " ";
      // Space presses a focused button or link.
      if (event.target.closest?.(space ? `${OWN_KEYS}, button, a` : OWN_KEYS)) return;
      const panel = panelFor(event.target);
      if (!panel) return;
      const page = panel.clientHeight * PAGE_SHARE;
      const distance = {
        ArrowDown: LINE,
        ArrowUp: -LINE,
        PageDown: page,
        PageUp: -page,
        " ": event.shiftKey ? -page : page,
        End: panel.scrollHeight,
        Home: -panel.scrollHeight,
      }[event.key];
      if (distance === undefined) return;
      event.preventDefault();
      const instant = event.repeat || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      panel.scrollBy({ top: distance, behavior: instant ? "auto" : "smooth" });
    };

    let finger = null;
    const touchStart = (event) => {
      const zoomed = window.visualViewport?.scale > 1.01;
      finger =
        event.touches.length === 1 && !zoomed && panelFor(event.target)
          ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
          : null;
    };
    const touchMove = (event) => {
      if (!finger) return;
      const { clientX: x, clientY: y } = event.touches[0];
      const panel = getScroller();
      if (panel && Math.abs(finger.y - y) > Math.abs(finger.x - x)) panel.scrollTop += finger.y - y;
      finger = { x, y };
    };

    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("keydown", key);
    // Only the room: dragging the menu's own strip opens and closes the menu.
    room.addEventListener("touchstart", touchStart, { passive: true });
    room.addEventListener("touchmove", touchMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      room.removeEventListener("touchstart", touchStart);
      room.removeEventListener("touchmove", touchMove);
    };
  }, [roomRef, getScroller, enabled]);
}
