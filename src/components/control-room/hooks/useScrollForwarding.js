// One way of scrolling everywhere. The ring is fixed to the window, so the page
// itself never scrolls; wheel, keyboard and finger go to whatever is in front.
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
const scrollsItself = (target, direction) => {
  if (!(target instanceof Element) || target.closest("[inert]")) return false;
  for (let node = target; node && !node.matches(OUTER); node = node.parentElement) {
    const room = node.scrollHeight - node.clientHeight;
    if (room <= 1) continue;
    const left = direction < 0 ? node.scrollTop : room - node.scrollTop;
    if (left > 1 && /(auto|scroll)/.test(getComputedStyle(node).overflowY)) return true;
  }
  return false;
};

export default function useScrollForwarding(roomRef, front, settings) {
  const { scrollEase, flingFriction, wheelNotch, lineStep, pageShare } = settings;
  const scroller = useMemo(() => createScroller({ scrollEase, flingFriction }), [scrollEase, flingFriction]);
  const frontRef = useRef(front);

  // Set as soon as a turn begins. What was still to come is not passed on.
  useLayoutEffect(() => {
    frontRef.current = front;
    scroller.stop();
  }, [front, scroller]);

  useEffect(() => {
    const room = roomRef.current;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");

    const wheel = (event) => {
      const { deltaX, deltaY, deltaMode } = event;
      // Zooming and sideways scrolling stay with the browser.
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.shiftKey) return;
      if (!deltaY || Math.abs(deltaX) > Math.abs(deltaY)) return;
      if (dialogIsOpen() || scrollsItself(event.target, deltaY)) return;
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
      if (!area || area.contains(event.target) || scrollsItself(event.target, 1)) return;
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

    // A finger on the panel in front scrolls it as usual. One that lands elsewhere,
    // or on a screen that has since turned away, moves the one in front.
    let finger = null;
    const touchStart = (event) => {
      scroller.stop();
      const zoomed = window.visualViewport?.scale > 1.01;
      const touch = event.touches[0];
      finger =
        event.touches.length === 1 && !zoomed
          ? { x: touch.clientX, y: touch.clientY, time: event.timeStamp, speed: 0, moved: false }
          : null;
    };
    const touchMove = (event) => {
      if (!finger) return;
      const { clientX: x, clientY: y } = event.touches[0];
      const area = frontRef.current();
      const distance = finger.y - y;
      const upright = Math.abs(distance) > Math.abs(finger.x - x);
      const passed = event.timeStamp - finger.time;
      finger.moved = Boolean(area && upright && !area.contains(event.target));
      if (finger.moved) {
        scroller.by(area, distance, false);
        if (passed > 0) finger.speed = 0.8 * (distance / passed) + 0.2 * finger.speed;
      }
      finger = { ...finger, x, y, time: event.timeStamp };
    };
    const touchEnd = (event) => {
      const area = frontRef.current();
      // Carries on for a moment, as scrolling by finger does.
      if (area && finger?.moved && event.timeStamp - finger.time < 80 && Math.abs(finger.speed) > 0.2) {
        scroller.fling(area, finger.speed);
      }
      finger = null;
    };

    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    // Only the room: dragging the menu's own strip opens and closes the menu.
    room.addEventListener("touchstart", touchStart, { passive: true });
    room.addEventListener("touchmove", touchMove, { passive: true });
    room.addEventListener("touchend", touchEnd, { passive: true });
    room.addEventListener("touchcancel", touchEnd, { passive: true });
    return () => {
      scroller.stop();
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      room.removeEventListener("touchstart", touchStart);
      room.removeEventListener("touchmove", touchMove);
      room.removeEventListener("touchend", touchEnd);
      room.removeEventListener("touchcancel", touchEnd);
    };
  }, [roomRef, scroller, wheelNotch, lineStep, pageShare]);
}
