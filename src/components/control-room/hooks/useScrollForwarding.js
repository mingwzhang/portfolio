// One way of scrolling with the wheel and the keyboard. The ring is fixed to the
// window, so the page itself never scrolls; they go to whatever is in front.
// Fingers are handled in useTouchGestures.
//
// Every wheel event is handled here, over the panel too. The browser ties a whole
// scroll gesture to the area it started on, so after a turn it would keep moving
// the screen just left until the visitor stopped and started again.
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import createScroller from "../utils/scroller";
import { dialogIsOpen } from "./useKeyboardNavigation";

const OWN_KEYS = "input, textarea, select, video, [contenteditable='true'], [role='slider']";
// Where looking for an inner scrolling area ends: the screens and the card are handled here.
const OUTER = ".control-room-scroller, .developer-id-scroll, body";

// An area between the target and the screen that can still scroll that way by itself.
export const scrollableAbove = (target, direction) => {
  if (!(target instanceof Element) || target.closest("[inert]")) return null;
  for (let node = target; node && !node.matches(OUTER); node = node.parentElement) {
    const room = node.scrollHeight - node.clientHeight;
    if (room <= 1) continue;
    const left = direction < 0 ? node.scrollTop : room - node.scrollTop;
    if (left > 1 && /(auto|scroll)/.test(getComputedStyle(node).overflowY)) return node;
  }
  return null;
};

export default function useScrollForwarding(front, settings) {
  const { scrollEase, flingFriction, wheelNotch, lineStep, pageShare } = settings;
  const scroller = useMemo(() => createScroller({ scrollEase, flingFriction }), [scrollEase, flingFriction]);
  const frontRef = useRef(front);

  // Set as soon as a turn begins. What was still to come is not passed on.
  useLayoutEffect(() => {
    frontRef.current = front;
    scroller.stop();
  }, [front, scroller]);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");

    const wheel = (event) => {
      const { deltaX, deltaY, deltaMode } = event;
      // Zooming and sideways scrolling stay with the browser.
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.shiftKey) return;
      if (!deltaY || Math.abs(deltaX) > Math.abs(deltaY)) return;
      if (dialogIsOpen() || scrollableAbove(event.target, deltaY)) return;
      const area = frontRef.current();
      if (!area) return;
      event.preventDefault();
      const unit = deltaMode === 1 ? lineStep : deltaMode === 2 ? area.clientHeight * pageShare : 1;
      const distance = deltaY * unit;
      const notched = deltaMode !== 0 || Math.abs(deltaY) >= wheelNotch;
      scroller.by(area, distance, notched && !reduced?.matches);
    };

    const key = (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const space = event.key === " ";
      // Space presses a focused button or link.
      if (event.target.closest?.(space ? `${OWN_KEYS}, button, a` : OWN_KEYS) || dialogIsOpen()) return;
      const area = frontRef.current();
      // With the focus inside the area, the browser does this itself.
      if (!area || area.contains(event.target) || scrollableAbove(event.target, 1)) return;
      const page = area.clientHeight * pageShare;
      const distance = {
        ArrowDown: lineStep,
        ArrowUp: -lineStep,
        PageDown: page,
        PageUp: -page,
        " ": event.shiftKey ? -page : page,
        End: area.scrollHeight,
        Home: -area.scrollHeight,
      }[event.key];
      if (distance === undefined) return;
      event.preventDefault();
      scroller.by(area, distance, !reduced?.matches);
    };

    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    return () => {
      scroller.stop();
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
    };
  }, [scroller, wheelNotch, lineStep, pageShare]);
}
