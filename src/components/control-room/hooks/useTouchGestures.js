// Every finger drag in the control room is moved from here, so that it behaves the
// same in every phone browser: up and down scrolls what is in front; sideways drags
// a row of things, or turns the room. Taps are left alone.
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import createScroller from "../utils/scroller";
import {
  createVelocity,
  dragAxis,
  followFinger,
  keepFromBrowser,
  oneFinger,
  onSeekBar,
  swallowClick,
} from "../../../shared/touch";
import { scrollableAbove } from "./useScrollForwarding";

// Controls that are dragged by the browser itself.
const NATIVE = "select, iframe, input[type='range'], [role='slider']";
// Places where a sideways drag does not turn the room. [data-swipe] boxes handle their own.
const NO_TURN = "input, textarea, [role='dialog'], [data-swipe], [data-no-swipe], .mini-game-container";
// A row of things with arrows beside it: dragging anywhere on it moves the row.
const ROWS = ".skill-row, .featured-picker-row";
const ROW_TRACK = ".skill-icon-row, .featured-project-picker";
const GLIDE = 0.2; // px per ms; faster than this, it carries on after the finger lifts

const leftToBrowser = (target, touch) =>
  target.closest(NATIVE) ||
  // In a field being typed in, a drag moves the cursor.
  (target === document.activeElement && target.matches("input, textarea")) ||
  onSeekBar(target, touch);

const wider = (node) => node.scrollWidth > node.clientWidth + 2;

const rowAt = (target, boundary) => {
  const track = target.closest(ROWS)?.querySelector(ROW_TRACK);
  if (track && wider(track)) return track;
  for (let node = target; node && node !== boundary; node = node.parentElement) {
    if (wider(node) && /(auto|scroll)/.test(getComputedStyle(node).overflowX)) return node;
  }
  return null;
};

export default function useTouchGestures(roomRef, front, turn, settings) {
  const { scrollEase, flingFriction, enableSwipeNavigation, swipeMinDistance, swipeFlickSpeed } = settings;
  const scrollers = useMemo(
    () => ({
      y: createScroller({ scrollEase, flingFriction }),
      x: createScroller({ scrollEase, flingFriction, axis: "x" }),
    }),
    [scrollEase, flingFriction],
  );
  const latest = useRef({ front, turn });

  // Set as soon as a turn begins, so a glide does not carry on to the next screen.
  useLayoutEffect(() => {
    latest.current = { front, turn };
  });
  useLayoutEffect(() => scrollers.y.stop(), [front, scrollers]);

  useEffect(() => {
    const room = roomRef.current;
    let abandon = null;

    // What this drag moves, decided once from where it started and which way it goes.
    const choose = (target, axis, distance) => {
      const area = latest.current.front();
      if (axis === "y") {
        const inner = scrollableAbove(target, distance);
        return { kind: "scroll", element: inner || area };
      }
      const row = area?.contains(target) ? rowAt(target, area) : null;
      if (row) return { kind: "row", element: row };
      return { kind: enableSwipeNavigation && !target.closest(NO_TURN) ? "turn" : "none" };
    };

    const start = (event) => {
      abandon?.();
      abandon = null;
      // A tap that stops a glide must not press what happens to be under it.
      const caught = scrollers.x.speed() > GLIDE || scrollers.y.speed() > GLIDE;
      scrollers.x.stop();
      scrollers.y.stop();
      const { target } = event;
      const touch = event.touches[0];
      if (!oneFinger(event) || leftToBrowser(target, touch)) return;

      const from = { x: touch.clientX, y: touch.clientY };
      const last = { ...from };
      const velocity = createVelocity();
      velocity.add(from.x, from.y, event.timeStamp);
      let drag = null;
      const cancel = () => {
        if (drag?.kind === "turn") latest.current.turn.release(0);
      };

      abandon = followFinger(target, {
        move(moved) {
          if (moved.touches.length !== 1) return abandon?.(); // two fingers: zooming
          const { clientX: x, clientY: y } = moved.touches[0];
          const dx = x - from.x;
          const dy = y - from.y;
          keepFromBrowser(moved, dx, dy);
          velocity.add(x, y, moved.timeStamp);
          if (!drag) {
            const axis = dragAxis(dx, dy);
            if (!axis) return;
            drag = choose(target, axis, -dy);
          }
          if (drag.kind === "scroll" && drag.element) scrollers.y.by(drag.element, last.y - y, false);
          else if (drag.kind === "row") scrollers.x.by(drag.element, last.x - x, false);
          else if (drag.kind === "turn") latest.current.turn.move(dx);
          last.x = x;
          last.y = y;
        },
        end(lifted) {
          abandon = null;
          if (!drag) {
            if (caught) swallowClick();
            return;
          }
          swallowClick();
          const speed = velocity.at(lifted.timeStamp);
          if (drag.kind === "scroll" && drag.element && Math.abs(speed.y) > GLIDE) {
            scrollers.y.fling(drag.element, -speed.y);
          } else if (drag.kind === "row" && Math.abs(speed.x) > GLIDE) {
            scrollers.x.fling(drag.element, -speed.x);
          } else if (drag.kind === "turn") {
            const dx = lifted.changedTouches[0].clientX - from.x;
            const quick = Math.abs(speed.x) >= swipeFlickSpeed;
            const flick = quick && speed.x * dx > 0 && Math.abs(dx) >= 15;
            const far = Math.abs(dx) >= swipeMinDistance && !(quick && speed.x * dx < 0);
            latest.current.turn.release(flick || far ? (dx < 0 ? 1 : -1) : 0);
          }
        },
        cancel,
      });
    };

    // Only the room: dragging the menu's own strip opens and closes the menu.
    room.addEventListener("touchstart", start, { passive: true });
    return () => {
      abandon?.();
      scrollers.x.stop();
      scrollers.y.stop();
      room.removeEventListener("touchstart", start);
    };
  }, [roomRef, scrollers, enableSwipeNavigation, swipeMinDistance, swipeFlickSpeed]);
}
