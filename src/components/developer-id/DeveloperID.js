// The identification card that introduces the developer. It lies over the control
// room and is not one of its panels.
import React, { memo, useEffect, useLayoutEffect, useRef } from "react";
import { FaIdBadge } from "react-icons/fa";
import { FiX } from "react-icons/fi";
import Intro from "../../sections/intro/Intro";
import { dialogIsOpen } from "../control-room/hooks/useKeyboardNavigation";
import { developerIDSettings as settings } from "./config/developerIDSettings";
import useDeveloperIDAnimation from "./hooks/useDeveloperIDAnimation";

// onClose(byKeyboard) closes without choosing a section.
function DeveloperID({ open, scrollRef, onClose, onNavigate, onResumeClick }) {
  const layer = useRef(null);
  const card = useRef(null);
  useDeveloperIDAnimation({ open, layerRef: layer, cardRef: card, scrollRef, settings });

  useLayoutEffect(() => {
    if (open) card.current.focus({ preventScroll: true, focusVisible: false });
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const escape = (event) => {
      // The resume window handles its own Escape first.
      if (event.key !== "Escape" || event.defaultPrevented || dialogIsOpen()) return;
      event.preventDefault();
      onClose(true);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [open, onClose]);

  return (
    <>
      {/* Dims and blurs the room, and takes the clicks meant to close the card. */}
      <div
        className={`developer-id-shade${open ? " is-shown" : ""}`}
        onClick={() => onClose(false)}
        aria-hidden="true"
      />
      {/* On touch screens this layer takes the taps around the card (see the style sheet). */}
      <div
        ref={layer}
        className="developer-id-layer"
        data-phase="closed"
        inert={!open}
        onClick={(event) => event.target === event.currentTarget && onClose(false)}
      >
        <div
          ref={card}
          id="developer-id"
          className="developer-id"
          role="dialog"
          aria-labelledby="developer-id-name"
          tabIndex={-1}
        >
          <div className="developer-id-frame">
            <div className="developer-id-body">
              <header className="developer-id-header">
                <FaIdBadge aria-hidden="true" />
                <p className="developer-id-label">Developer ID</p>
                <span className="developer-id-barcode" aria-hidden="true" />
                <button
                  type="button"
                  className="developer-id-close"
                  onClick={(event) => onClose(event.detail === 0)}
                  aria-label="Close Developer ID"
                >
                  <FiX aria-hidden="true" size={20} />
                </button>
              </header>
              <div ref={scrollRef} className="developer-id-scroll">
                <Intro onNavigate={onNavigate} onResumeClick={onResumeClick} />
                <footer className="developer-id-footer">
                  © {new Date().getFullYear()} Mingwei Zhang — Built with React.
                </footer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default memo(DeveloperID);
