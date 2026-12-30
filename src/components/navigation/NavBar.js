import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FaLinkedin, FaChevronUp, FaChevronDown } from "react-icons/fa";

// Narrow screens and sideways phones have little room, so the menu starts closed and closes after use.
const COMPACT_QUERY = "(max-width: 768px), (max-height: 500px)";
const isCompactScreen = () => window.matchMedia(COMPACT_QUERY).matches;

// Height of the closed menu: just its "Show Menu" strip.
const CLOSED_HEIGHT = 30;

const NavBar = ({ items, activeId, cardOpen, onNavigate, onNameClick, onHeightChange, onResumeClick }) => {
  const [navHidden, setNavHidden] = useState(isCompactScreen);
  const dragStartY = useRef(null);

  const navRef = useRef(null);

  // A menu left open while the window becomes small (a tablet being turned) would
  // cover the whole page, so it closes.
  useEffect(() => {
    const query = window.matchMedia(COMPACT_QUERY);
    const close = () => query.matches && setNavHidden(true);
    query.addEventListener?.("change", close);
    return () => query.removeEventListener?.("change", close);
  }, []);

  // Tells the page how much room the menu takes. On small screens the open menu
  // lies over the page, so only the closed height counts there.
  useLayoutEffect(() => {
    const report = () =>
      onHeightChange(navHidden || isCompactScreen() ? CLOSED_HEIGHT : navRef.current.offsetHeight);
    report();
    window.addEventListener("resize", report);
    const observer = window.ResizeObserver ? new ResizeObserver(report) : null;
    observer?.observe(navRef.current);
    return () => {
      window.removeEventListener("resize", report);
      observer?.disconnect();
    };
  }, [navHidden, onHeightChange]);

  const closeIfCompact = () => isCompactScreen() && setNavHidden(true);
  const goTo = (id) => {
    onNavigate(id);
    closeIfCompact();
  };

  const beginDrag = (event) => {
    dragStartY.current = event.touches ? event.touches[0].clientY : event.clientY;
  };

  const moveDrag = (event) => {
    if (dragStartY.current === null) return;
    const currentY = event.touches ? event.touches[0].clientY : event.clientY;
    const distance = dragStartY.current - currentY;
    if (distance > 45) {
      setNavHidden(true);
      dragStartY.current = null;
    }
    if (distance < -45) {
      setNavHidden(false);
      dragStartY.current = null;
    }
  };

  return (
    <nav ref={navRef} className={`nav-bar ${navHidden ? "hidden" : ""}`} aria-label="Main navigation">
      <div className="nav-container nav-layout">
        {/* Folded away, the menu is off screen, so the keyboard skips it too. */}
        <div className="nav-content" id="portfolio-navigation" inert={navHidden}>
          <div className="nav-upper">
            <div className="nav-left">
              {/* Opens and closes the Developer ID card. */}
              <button
                type="button"
                className="nav-btn nav-name nav-text"
                onClick={(event) => {
                  onNameClick(event);
                  closeIfCompact();
                }}
                aria-haspopup="dialog"
                aria-expanded={cardOpen}
                aria-controls="developer-id"
              >
                Mingwei Zhang
              </button>
            </div>
            <div className="nav-actions" aria-label="Profile links">
              <button type="button" onClick={onResumeClick} className="nav-btn nav-resume nav-text">
                Resume
              </button>
              <a
                href="https://github.com/mingwzhang"
                target="_blank"
                rel="noopener noreferrer"
                className="nav-btn nav-item nav-text nav-github"
              >
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/mingwei-zhang1/"
                target="_blank"
                rel="noopener noreferrer"
                className="nav-btn nav-linkedin nav-text"
              >
                <FaLinkedin size={16} style={{ marginRight: "0.35rem" }} />
                LinkedIn
              </a>
            </div>
          </div>
          <div className="nav-section-row" aria-label="Portfolio sections">
            {items.map(({ id, title }) => (
              <button
                type="button"
                key={id}
                onClick={() => goTo(id)}
                className="nav-btn nav-item nav-text"
                aria-current={activeId === id ? "page" : undefined}
              >
                {title}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          className={`nav-toggle-btn ${navHidden ? "nav-hidden" : ""}`}
          onClick={() => setNavHidden((previous) => !previous)}
          onTouchStart={beginDrag}
          onTouchMove={moveDrag}
          onTouchEnd={() => {
            dragStartY.current = null;
          }}
          onMouseDown={beginDrag}
          onMouseMove={moveDrag}
          onMouseUp={() => {
            dragStartY.current = null;
          }}
          onMouseLeave={() => {
            dragStartY.current = null;
          }}
          aria-expanded={!navHidden}
          aria-controls="portfolio-navigation"
          title={navHidden ? "Show menu" : "Hide menu"}
        >
          {navHidden ? (
            <>
              <FaChevronDown aria-hidden="true" />
              <span className="nav-toggle-text">Show Menu</span>
            </>
          ) : (
            <>
              <FaChevronUp aria-hidden="true" />
              <span className="nav-toggle-text">Hide Menu</span>
            </>
          )}
        </button>
      </div>
    </nav>
  );
};

export default NavBar;
