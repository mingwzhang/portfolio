// A box that is swiped sideways, such as a video or a picture. It follows the
// finger, then goes on to the next one or springs back. Up and down is left alone.
// Give the returned ref to the box, together with data-swipe.
import { useCallback, useLayoutEffect, useRef } from "react";
import { createVelocity, dragAxis, followFinger, keepFromBrowser, oneFinger, onSeekBar, swallowClick } from "./touch";

const FAR = 45; // px that always count
const FLICK = 0.3; // px per ms; a quick flick counts when shorter
const SHORTEST = 15; // px

const slide = (node, from) => {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  node.animate?.([{ transform: `translateX(${from}px)` }, { transform: "translateX(0)" }], {
    duration: 220,
    easing: "ease-out",
  });
};

// onStep gets 1 for the next one, -1 for the one before.
export default function useSwipeSlide(onStep) {
  const latest = useRef(onStep);
  useLayoutEffect(() => {
    latest.current = onStep;
  });

  return useCallback((node) => {
    if (!node) return undefined;
    let abandon = null;

    const start = (event) => {
      abandon?.();
      abandon = null;
      const touch = event.touches[0];
      if (!oneFinger(event) || onSeekBar(event.target, touch)) return;
      const velocity = createVelocity();
      velocity.add(touch.clientX, touch.clientY, event.timeStamp);
      let axis = null;
      const reset = () => {
        node.style.transform = "";
      };

      abandon = followFinger(event.target, {
        move(moved) {
          if (moved.touches.length !== 1) return abandon?.();
          const { clientX: x, clientY: y } = moved.touches[0];
          const dx = x - touch.clientX;
          const dy = y - touch.clientY;
          velocity.add(x, y, moved.timeStamp);
          axis = axis || dragAxis(dx, dy);
          // Up and down belongs to the page.
          if (axis === "y" || (!axis && Math.abs(dx) <= Math.abs(dy))) return;
          keepFromBrowser(moved, dx, dy);
          if (axis) node.style.transform = `translateX(${dx}px)`;
        },
        end(lifted) {
          abandon = null;
          if (axis !== "x") return;
          const dx = lifted.changedTouches[0].clientX - touch.clientX;
          const speed = velocity.at(lifted.timeStamp).x;
          const flick = Math.abs(speed) >= FLICK && speed * dx > 0 && Math.abs(dx) >= SHORTEST;
          const pulledBack = Math.abs(speed) >= FLICK && speed * dx < 0;
          reset();
          swallowClick();
          if (flick || (Math.abs(dx) >= FAR && !pulledBack)) {
            const step = dx < 0 ? 1 : -1;
            latest.current(step);
            slide(node, step * node.clientWidth * 0.35);
          } else {
            slide(node, dx);
          }
        },
        cancel: reset,
      });
    };

    node.addEventListener("touchstart", start, { passive: true });
    return () => {
      abandon?.();
      node.removeEventListener("touchstart", start);
    };
  }, []);
}
