import React, { useState } from "react";
import { usePanelActive } from "../../../shared/PanelActiveContext";

// A large preview of one set of artwork. Animated sets move while the mouse is over
// the card or the keyboard is on it; the moving picture is only downloaded then.
export default function ArtworkCard({ name, count, preview, onOpen }) {
  const [wanted, setWanted] = useState(false);
  const panelActive = usePanelActive();

  const play = () => setWanted(!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const stop = () => setWanted(false);

  return (
    <button
      type="button"
      className="artwork-card"
      aria-label={`View ${name}, ${count} examples`}
      onClick={(event) => {
        stop();
        onOpen(event);
      }}
      onPointerEnter={(event) => event.pointerType === "mouse" && play()}
      onPointerLeave={stop}
      onFocus={(event) => event.target.matches(":focus-visible") && play()}
      onBlur={stop}
    >
      <span className="artwork-card-picture">
        <img src={preview.still} alt="" width="480" height="300" loading="lazy" />
        {wanted && panelActive && preview.moving && <img className="artwork-card-moving" src={preview.moving} alt="" />}
        <span className="artwork-card-count" aria-hidden="true">
          {count}
        </span>
      </span>
      <span className="artwork-card-name">{name}</span>
    </button>
  );
}
