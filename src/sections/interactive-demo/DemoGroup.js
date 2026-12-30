import React, { useEffect, useRef } from "react";
import PanelActiveContext, { usePanelActive } from "../../shared/PanelActiveContext";

// One part of the section, shown when its tab is chosen. It stays in the page while
// hidden, so a score, a video position or an open gallery is kept. Hidden parts
// rest: videos pause, and timers that use usePanelActive() stop.
export default function DemoGroup({ kind, selected, note, children }) {
  const panelActive = usePanelActive();
  const element = useRef(null);

  useEffect(() => {
    if (!selected) element.current.querySelectorAll("video").forEach((video) => video.pause());
  }, [selected]);

  return (
    <div
      ref={element}
      id={`demo-panel-${kind}`}
      className={`demo-group demo-group-${kind}`}
      role="tabpanel"
      aria-labelledby={`demo-tab-${kind}`}
      hidden={!selected}
    >
      {note && <p className="demo-group-note">{note}</p>}
      <div className="demo-group-body">
        <PanelActiveContext.Provider value={panelActive && selected}>{children}</PanelActiveContext.Provider>
      </div>
    </div>
  );
}
