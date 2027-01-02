// Lets the ring follow a sideways finger. "drag" is null when no finger has it;
// "pull" is how far it has been turned, in screens, and "held" whether the finger
// is still down. Lifting it turns one screen on, or lets the ring swing back.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

export const SWING_BACK = 250; // ms
const FURTHEST = 0.9; // of a screen

export default function useRingDrag({ step, turning, width, animate }) {
  const [drag, setDrag] = useState(null);
  const latest = useRef({});
  const timer = useRef(0);

  useLayoutEffect(() => {
    latest.current = { step, turning, width, animate };
  });
  useEffect(() => () => clearTimeout(timer.current), []);

  const turn = useMemo(
    () => ({
      move(dx) {
        const { turning, width, animate } = latest.current;
        // While the ring is already turning, the swipe only counts when lifted.
        if (turning || !animate || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
        clearTimeout(timer.current);
        setDrag({ pull: Math.max(-FURTHEST, Math.min(FURTHEST, -dx / width)), held: true });
      },
      release(direction) {
        clearTimeout(timer.current);
        if (direction) {
          setDrag(null);
          latest.current.step(direction);
          return;
        }
        setDrag((current) => current && { pull: 0, held: false });
        timer.current = setTimeout(() => setDrag(null), SWING_BACK + 60);
      },
    }),
    [],
  );

  return { drag, turn };
}
