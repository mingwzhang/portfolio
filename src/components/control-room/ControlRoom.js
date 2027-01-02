// The ring of screens. The visitor stays in the middle and the ring turns around them.
import React, { useCallback, useEffect, useRef } from "react";
import { FiHome } from "react-icons/fi";
import TopButton from "../navigation/TopButton";
import ControlRoomPanel from "./ControlRoomPanel";
import ControlRoomIndicators from "./ControlRoomIndicators";
import { ControlRoomArrow } from "./ControlRoomArrows";
import useFlatAtRest from "./hooks/useFlatAtRest";
import useKeyboardNavigation from "./hooks/useKeyboardNavigation";
import usePanelGeometry from "./hooks/usePanelGeometry";
import useRingDrag, { SWING_BACK } from "./hooks/useRingDrag";
import useScrollForwarding from "./hooks/useScrollForwarding";
import useTouchGestures from "./hooks/useTouchGestures";
import { panelTransform, ringTransform } from "./utils/panelGeometry";
import { panelsInView, shortestSteps, wrapIndex } from "./utils/rotationMath";

// "covered" is true while the Developer ID card lies over the room; "overlayRef" is what scrolls in it.
export default function ControlRoom({ panels, navigation, covered, overlayRef }) {
  const { position, index, activeId, sweep, duration, step, show, openCard } = navigation;
  const count = panels.length;
  const room = useRef(null);
  const stage = useRef(null);
  const scrollers = useRef({});
  const visited = useRef(new Set());
  const keepScroller = useCallback((id, node) => (scrollers.current[id] = node), []);
  const { settings, geometry } = usePanelGeometry(stage, count);

  useKeyboardNavigation(step, !covered && settings.enableKeyboardNavigation);
  const front = useCallback(
    () => (covered ? overlayRef.current : scrollers.current[activeId]),
    [covered, activeId, overlayRef],
  );
  useScrollForwarding(front, settings);
  const { drag, turn } = useRingDrag({
    step,
    turning: Boolean(sweep),
    width: geometry.width,
    animate: settings.enableRotationAnimation,
  });
  useTouchGestures(room, front, turn, settings);
  const { at, flat, moving } = useFlatAtRest(position, Boolean(sweep || drag), room);
  const ringAt = moving && drag ? at + drag.pull : at;

  // Draw only what can be seen. A panel is created the first time it comes into view
  // and then kept, so that videos, scores and typed text are not lost.
  const reach = drag ? 1 : 0; // a dragged ring shows a screen further each way
  const inView = panelsInView(sweep?.low ?? position - reach, sweep?.high ?? position + reach, count);
  inView.forEach((i) => visited.current.add(panels[i].id));

  // Move keyboard focus to the new panel, unless it is on the menu, an arrow or a dot.
  useEffect(() => {
    if (covered) return;
    const focused = document.activeElement;
    if (!focused || focused === document.body || focused.closest(".control-room-scroller, .developer-id")) {
      scrollers.current[activeId]?.focus({ preventScroll: true, focusVisible: false });
    }
  }, [covered, activeId]);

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
    "--cr-duration": `${drag && !drag.held ? SWING_BACK : duration}ms`,
    "--cr-easing": settings.rotationEasing,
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
      className={`control-room${moving ? " is-turning" : ""}${drag?.held ? " is-dragging" : ""}${flat ? " is-flat" : ""}`}
      style={variables}
      inert={covered}
    >
      {!covered && <h1 className="visually-hidden">Mingwei Zhang, Software &amp; Game Developer</h1>}
      <p className="visually-hidden" aria-live="polite">
        {covered ? "" : `Showing ${panels[index].title}`}
      </p>

      <div ref={stage} className="control-room-stage" style={{ perspective: flat ? undefined : `${geometry.perspective}px` }}>
        <div
          className="control-room-ring"
          style={{
            width: geometry.width,
            height: geometry.height,
            transform: flat ? "none" : ringTransform(ringAt, geometry),
          }}
        >
          {panels.map((panel, i) => {
            if (!visited.current.has(panel.id)) return null;
            const isActive = i === index;
            const isSide = Math.abs(shortestSteps(index, i, count)) > 0;
            let transform = panelTransform(i, geometry, isSide ? settings.sidePanelHeightScale : 1);
            if (flat) {
              transform = isActive
                ? "none"
                : `perspective(${geometry.perspective}px) ${ringTransform(at, geometry)} ${transform}`;
            }
            return (
              <ControlRoomPanel
                key={panel.id}
                panel={panel}
                fitMinimum={Math.max(settings.fitMinimum, panel.settings?.fitMinimum ?? 0)}
                transform={transform}
                isActive={isActive}
                isLive={isActive && !covered}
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
          onClick={openCard}
          aria-label="Home: open the Developer ID"
          aria-haspopup="dialog"
          title="Home"
        >
          <FiHome aria-hidden="true" size={20} />
        </button>
      </div>

      {!covered && <TopButton onClick={scrollToTop} label="Back to the top of this section" />}
    </div>
  );
}
