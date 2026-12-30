// Recalculates the layout only when the window, the space or the panel count changes.
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { controlRoomSettings, settingsFor } from "../config/controlRoomSettings";
import { computeGeometry } from "../utils/panelGeometry";

export default function usePanelGeometry(stageRef, count) {
  const [size, setSize] = useState({ windowWidth: window.innerWidth, stageHeight: 0 });

  const measure = useMemo(
    () => () => {
      const next = {
        windowWidth: document.documentElement.clientWidth,
        stageHeight: stageRef.current?.clientHeight || 0,
      };
      setSize((previous) =>
        previous.windowWidth === next.windowWidth && previous.stageHeight === next.stageHeight ? previous : next,
      );
    },
    [stageRef],
  );

  // After every render, before the browser paints: the menu's height arrives just
  // after the first one, and measuring later would resize the screens in view.
  useLayoutEffect(measure);

  useEffect(() => {
    window.addEventListener("resize", measure);
    const observer = window.ResizeObserver ? new ResizeObserver(measure) : null;
    if (observer && stageRef.current) observer.observe(stageRef.current);
    return () => {
      window.removeEventListener("resize", measure);
      observer?.disconnect();
    };
  }, [measure, stageRef]);

  return useMemo(() => {
    const settings = settingsFor(size.windowWidth, controlRoomSettings);
    return { settings, geometry: computeGeometry({ ...size, count, settings }) };
  }, [size, count]);
}
