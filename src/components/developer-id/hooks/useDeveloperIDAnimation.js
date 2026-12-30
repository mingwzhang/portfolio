// The card comes down from above the screen, and leaves by shrinking into the name
// button that opens it again. Only transform and opacity move.
import { useEffect, useLayoutEffect, useRef } from "react";

// The menu's name button; while the menu is folded away, the strip that brings it back.
export const nameButton = () =>
  document.querySelector(".nav-bar:not(.hidden) .nav-name") || document.querySelector(".nav-toggle-btn");

// Puts the middle of the card on the middle of the target, small enough to fit in it.
const into = (target, card) => {
  const to = target.getBoundingClientRect();
  const x = to.left + to.width / 2 - (card.left + card.width / 2);
  const y = to.top + to.height / 2 - (card.top + card.height / 2);
  return `translate(${x}px, ${y}px) scale(${Math.min(to.width / card.width, to.height / card.height)})`;
};

export default function useDeveloperIDAnimation({ open, layerRef, cardRef, scrollRef, settings }) {
  const running = useRef(null);
  const wasOpen = useRef(false);

  useLayoutEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    const layer = layerRef.current;
    const card = cardRef.current;
    const finished = () => (layer.dataset.phase = open ? "open" : "closed");

    // If the card was still on its way, the new movement starts from where it is.
    let from = null;
    if (running.current) {
      const { transform, opacity } = getComputedStyle(card);
      from = { transform, opacity: Number(opacity) };
      running.current.cancel();
      running.current = null;
    } else if (open) {
      scrollRef.current.scrollTop = 0;
    }

    if (!card.animate || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      finished();
      return;
    }
    layer.dataset.phase = open ? "opening" : "closing";

    const place = card.getBoundingClientRect();
    const rest = { transform: "none", opacity: 1 };
    const target = nameButton();
    const start =
      from || (open ? { transform: `translateY(${-(place.bottom + settings.slideExtra)}px)`, opacity: 0 } : rest);
    const frames = open
      ? [start, rest]
      : [
          start,
          { opacity: start.opacity * settings.closeFadeOpacity, offset: settings.closeFadeAt },
          { transform: into(target, place), opacity: 0 },
        ];
    const animation = card.animate(frames, {
      duration: open ? settings.openDuration : settings.closeDuration,
      easing: open ? settings.openEasing : settings.closeEasing,
      fill: "both",
    });
    running.current = animation;
    animation.onfinish = () => {
      running.current = null;
      finished();
      animation.cancel();
    };
  }, [open, layerRef, cardRef, scrollRef, settings]);

  // A new window size moves both ends of the movement, so go straight to the end.
  useEffect(() => {
    const finish = () => running.current?.finish();
    window.addEventListener("resize", finish);
    return () => window.removeEventListener("resize", finish);
  }, []);
}
