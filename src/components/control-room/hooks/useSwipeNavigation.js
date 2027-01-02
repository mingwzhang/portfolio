// Turns the ring for a clear sideways swipe. It may start on a button or a link:
// a finger that has travelled this far does not press it.
import { useEffect } from "react";

// Places where a sideways drag already means something else.
const OWN_GESTURES =
  "input, textarea, select, video, iframe, [role='tablist'], [role='dialog'], " +
  ".featured-video-frame, .skill-row, .mini-game-container, [data-no-swipe]";

const startsOnOwnGesture = (target, boundary) => {
  if (target.closest(OWN_GESTURES)) return true;
  for (let node = target; node && node !== boundary; node = node.parentElement) {
    const scrolls = node.scrollWidth > node.clientWidth + 2 && /(auto|scroll)/.test(getComputedStyle(node).overflowX);
    if (scrolls) return true;
  }
  return false;
};

export default function useSwipeNavigation(ref, step, settings) {
  const { enableSwipeNavigation, swipeMinDistance, swipeDirectionRatio, swipeMaxDuration } = settings;

  useEffect(() => {
    const element = ref.current;
    if (!element || !enableSwipeNavigation) return undefined;
    let start = null;

    const begin = (event) => {
      const touch = event.touches[0];
      const zoomed = window.visualViewport?.scale > 1.01;
      start =
        event.touches.length === 1 && !zoomed && !startsOnOwnGesture(event.target, element)
          ? { x: touch.clientX, y: touch.clientY, time: event.timeStamp }
          : null;
    };
    const end = (event) => {
      if (!start) return;
      const touch = event.changedTouches[0];
      const x = touch.clientX - start.x;
      const y = touch.clientY - start.y;
      const quick = event.timeStamp - start.time <= swipeMaxDuration;
      start = null;
      if (!quick || window.getSelection()?.toString()) return;
      if (Math.abs(x) >= swipeMinDistance && Math.abs(x) > Math.abs(y) * swipeDirectionRatio) step(x < 0 ? 1 : -1);
    };
    const cancel = () => (start = null);

    element.addEventListener("touchstart", begin, { passive: true });
    element.addEventListener("touchend", end, { passive: true });
    element.addEventListener("touchcancel", cancel, { passive: true });
    return () => {
      element.removeEventListener("touchstart", begin);
      element.removeEventListener("touchend", end);
      element.removeEventListener("touchcancel", cancel);
    };
  }, [ref, step, enableSwipeNavigation, swipeMinDistance, swipeDirectionRatio, swipeMaxDuration]);
}
