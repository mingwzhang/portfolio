// The ring of screens. The visitor stays in the middle and the ring turns around them.
import React, { useCallback, useEffect, useRef } from "react";
import { FiHome } from "react-icons/fi";
import TopButton from "../navigation/TopButton";
import ControlRoomPanel from "./ControlRoomPanel";
import ControlRoomIndicators from "./ControlRoomIndicators";
import { ControlRoomArrow } from "./ControlRoomArrows";
import useKeyboardNavigation from "./hooks/useKeyboardNavigation";
import usePanelGeometry from "./hooks/usePanelGeometry";
import useSwipeNavigation from "./hooks/useSwipeNavigation";
import { panelTransform, ringTransform } from "./utils/panelGeometry";
import { panelsInView, shortestSteps, wrapIndex } from "./utils/rotationMath";

const WHEEL_LINE = 24; // px, for mice that report lines instead of pixels

export default function ControlRoom({ panels, navigation }) {
  const { open, position, index, activeId, sweep, duration, step, show, home } = navigation;
  const count = panels.length;
  const room = useRef(null);
  const stage = useRef(null);
  const scrollers = useRef({});
  const visited = useRef(new Set());
  const keepScroller = useCallback((id, node) => (scrollers.current[id] = node), []);
  const { settings, geometry } = usePanelGeometry(stage, count);

  useKeyboardNavigation(step, open && settings.enableKeyboardNavigation);
  useSwipeNavigation(room, step, settings);

  // Draw only what can be seen. A panel is created the first time it comes into view
  // and then kept, so that videos, scores and typed text are not lost.
  const inView = panelsInView(sweep?.low ?? position, sweep?.high ?? position, count);
  inView.forEach((i) => visited.current.add(panels[i].id));

  // Move keyboard focus to the new panel, unless it is on the menu, an arrow or a dot.
  useEffect(() => {
    if (!open) return;
    const focused = document.activeElement;
    if (!focused || focused === document.body || focused.closest(".control-room-scroller")) {
      scrollers.current[activeId]?.focus({ preventScroll: true, focusVisible: false });
    }
  }, [open, activeId]);

  // The wheel scrolls the middle panel, also when the pointer is beside it.
  const handleWheel = (event) => {
    const scroller = scrollers.current[activeId];
    if (!scroller || event.ctrlKey || scroller.contains(event.target)) return;
    scroller.scrollTop += event.deltaY * (event.deltaMode === 1 ? WHEEL_LINE : 1);
  };

  const scrollToTop = () => scrollers.current[activeId]?.scrollTo({ top: 0, behavior: "smooth" });

  const arrowsInGap =
    settings.arrowPlacement === "gap" ||
    (settings.arrowPlacement === "auto" && geometry.screenGap >= settings.arrowSize);

  const arrow = (direction, style) => {
    if (!settings.showNavigationArrows) return null;
    const target = panels[wrapIndex(index + direction, count)];
    return <ControlRoomArrow direction={direction} title={target.title} onClick={step} style={style} />;
  };
  // Centre of each gap, measured from the middle of the window.
  const gapOffset = (geometry.width + geometry.screenGap) / 2;

  const variables = {
    "--cr-duration": `${duration}ms`,
    "--cr-easing": settings.rotationEasing,
    "--cr-enter": `${settings.enterDuration}ms`,
    "--cr-side-opacity": settings.adjacentPanelOpacity,
    "--cr-side-shade": 1 - settings.adjacentPanelBrightness,
    "--cr-border-width": `${settings.borderWidth}px`,
    "--cr-border-color": settings.borderColor,
    "--cr-glow": `${settings.glowSize}px`,
    "--cr-background": settings.panelBackground,
    "--cr-arrow-size": `${settings.arrowSize}px`,
    "--cr-dot-size": `${settings.indicatorSize}px`,
  };

  return (
    <div
      ref={room}
      className={`control-room${open ? " is-open" : ""}${sweep ? " is-turning" : ""}`}
      style={variables}
      inert={!open}
      onWheel={handleWheel}
    >
      <h1 className="visually-hidden">Mingwei Zhang, Software &amp; Game Developer</h1>
      <p className="visually-hidden" aria-live="polite">
        {open ? `Showing ${panels[index].title}` : ""}
      </p>

      <div ref={stage} className="control-room-stage" style={{ perspective: `${geometry.perspective}px` }}>
        <div
          className="control-room-ring"
          style={{
            width: geometry.width,
            height: geometry.height,
            transform: ringTransform(position, geometry),
          }}
        >
          {panels.map((panel, i) => {
            if (!visited.current.has(panel.id)) return null;
            const isActive = open && i === index;
            const isSide = Math.abs(shortestSteps(index, i, count)) > 0;
            return (
              <ControlRoomPanel
                key={panel.id}
                panel={panel}
                transform={panelTransform(i, geometry, isSide ? settings.sidePanelHeightScale : 1)}
                isActive={isActive}
                isShown={inView.has(i)}
                onSelect={settings.clickableSidePanels ? show : undefined}
                onScroller={keepScroller}
              />
            );
          })}
        </div>
        {arrowsInGap && arrow(-1, { left: `calc(50% - ${gapOffset}px)` })}
        {arrowsInGap && arrow(1, { left: `calc(50% + ${gapOffset}px)` })}
      </div>

      <div className="control-room-bar">
        {!arrowsInGap && arrow(-1)}
        {settings.showPositionIndicators && (
          <ControlRoomIndicators panels={panels} activeId={activeId} onSelect={show} />
        )}
        {!arrowsInGap && arrow(1)}
        <button
          type="button"
          className="control-room-home"
          onClick={home}
          aria-label="Back to the introduction"
          title="Home"
        >
          <FiHome aria-hidden="true" size={20} />
        </button>
      </div>

      {open && <TopButton onClick={scrollToTop} label="Back to the top of this section" />}
    </div>
  );
}
