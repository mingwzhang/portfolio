// The first visit of a session: the room turns to a stop (if set to turn), then the card comes down.
// Any click, key, wheel or touch skips to the end.
import { useEffect, useState } from "react";
import { panelIdFromAddress } from "../../control-room/hooks/usePanelHistory";
import { recall, remember } from "../../../shared/sessionMemory";

const SEEN = "developerID.introSeen";
// "click" and not "pointerdown": the card must not appear under a button that is still
// held down, or its release would count as a click outside the card.
const INPUTS = ["click", "keydown", "wheel", "touchmove"];

// Not for a link to a section, a second load in the same session, or reduced motion.
export const shouldPlayIntro = (panels) =>
  panelIdFromAddress(panels) === "home" &&
  !recall(SEEN) &&
  !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Returns true until the card may come down.
export default function useIntroSequence(play, position, arrive, settings) {
  const [playing, setPlaying] = useState(play);

  useEffect(() => {
    if (!playing) return undefined;
    remember(SEEN, "yes");
    // Two frames, so that the starting position is drawn before the turn.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => arrive(position, settings.introTurnDuration));
    });
    const timer = setTimeout(() => setPlaying(false), settings.introCardDelay);
    const skip = (event) => {
      // The name button asks for the card, which is on its way.
      if (event.target.closest?.(".nav-name")) return;
      arrive(position, 0);
      setPlaying(false);
    };
    INPUTS.forEach((type) => window.addEventListener(type, skip, { capture: true, passive: true }));
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      INPUTS.forEach((type) => window.removeEventListener(type, skip, { capture: true }));
    };
  }, [playing, position, arrive, settings]);

  return playing;
}
