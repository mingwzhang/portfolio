// One screen of the ring: its frame, its own scrolling area and the section inside.
import React, { memo, useCallback, useEffect, useRef } from "react";
import PanelActiveContext, { PanelFrontContext } from "../../shared/PanelActiveContext";
import useFitToPanel from "./hooks/useFitToPanel";

// Sections are not re-rendered just because the ring turns.
const PanelContent = memo(function PanelContent({ component: Section, fitMinimum }) {
  const content = useRef(null);
  useFitToPanel(content, fitMinimum);
  return (
    <div ref={content} className="portfolio-main control-room-content">
      <Section />
    </div>
  );
});

// "isLive" is false for side panels, and for the front one while the card covers it.
function ControlRoomPanel({ panel, fitMinimum, transform, isActive, isLive, isShown, onSelect, onScroller }) {
  const element = useRef(null);
  const scrollerRef = useCallback((node) => onScroller(panel.id, node), [onScroller, panel.id]);

  // Stop videos when their panel is left. They stay paused until the visitor presses play.
  useEffect(() => {
    if (!isLive) element.current.querySelectorAll("video").forEach((video) => video.pause());
  }, [isLive]);

  const { adjacentPanelOpacity, adjacentPanelBrightness, borderWidth, borderColor, glowSize, panelBackground } =
    panel.settings || {};
  const overrides = {
    "--cr-side-opacity": adjacentPanelOpacity,
    "--cr-side-shade": adjacentPanelBrightness === undefined ? undefined : 1 - adjacentPanelBrightness,
    "--cr-border-width": borderWidth === undefined ? undefined : `${borderWidth}px`,
    "--cr-border-color": borderColor,
    "--cr-glow": glowSize === undefined ? undefined : `${glowSize}px`,
    "--cr-background": panelBackground,
  };

  return (
    <div
      ref={element}
      id={`control-panel-${panel.id}`}
      className={`control-room-panel${isActive ? " is-active" : ""}${isShown ? "" : " is-out-of-view"}`}
      style={{ ...overrides, transform }}
    >
      <div
        ref={scrollerRef}
        className="control-room-scroller"
        role="group"
        aria-label={panel.title}
        aria-hidden={!isActive}
        inert={!isActive}
        tabIndex={isActive ? 0 : -1}
      >
        <PanelFrontContext.Provider value={isActive}>
          <PanelActiveContext.Provider value={isLive}>
            <PanelContent component={panel.component} fitMinimum={fitMinimum} />
          </PanelActiveContext.Provider>
        </PanelFrontContext.Provider>
      </div>
      {/* Covers a side panel, so clicking it turns to it without pressing anything inside. */}
      {!isActive && onSelect && (
        <button
          type="button"
          className="control-room-select"
          onClick={() => onSelect(panel.id)}
          tabIndex={-1}
          aria-hidden="true"
          title={`Show ${panel.title}`}
        />
      )}
    </div>
  );
}

export default memo(ControlRoomPanel);
