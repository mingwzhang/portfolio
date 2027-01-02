// On touch screens the ring is flat while it stands still. Phone browsers can be
// unreliable about touches inside 3D transforms, so the screen in front is left as
// an ordinary box; each side screen carries its own perspective and looks the same.
// For a turn the 3D ring comes back. The turn starts one render late, so that the
// ring is already in place when it begins to move.
import { useLayoutEffect, useRef, useState } from "react";

export default function useFlatAtRest(position, turning, roomRef) {
  const [touch] = useState(() => Boolean(window.matchMedia?.("(pointer: coarse)").matches));
  const [raised, setRaised] = useState(false); // the ring is in 3D
  const resting = useRef(position);
  const waiting = touch && turning && !raised; // the first render of a turn

  useLayoutEffect(() => {
    if (!turning) resting.current = position;
    if (!touch || turning === raised) return;
    // Style the 3D ring where it stood, before it is told to move.
    if (turning) void roomRef.current.offsetWidth;
    setRaised(turning);
  }, [position, turning, raised, touch, roomRef]);

  return {
    at: waiting ? resting.current : position, // where to draw the ring
    flat: touch && !turning && !raised,
    moving: turning && !waiting,
  };
}
