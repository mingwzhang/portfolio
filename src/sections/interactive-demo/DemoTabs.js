import React, { useRef } from "react";

// The tab row. Left and right arrows, Home and End move between the tabs.
export default function DemoTabs({ tabs, selected, onSelect }) {
  const buttons = useRef({});

  const handleKeyDown = (event, index) => {
    const last = tabs.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onSelect(tabs[next].kind);
    buttons.current[tabs[next].kind].focus();
  };

  return (
    <div className="demo-tabs" role="tablist" aria-label="Technical demos and assets">
      {tabs.map(({ kind, title }, index) => (
        <button
          key={kind}
          ref={(button) => {
            buttons.current[kind] = button;
          }}
          type="button"
          role="tab"
          id={`demo-tab-${kind}`}
          className={`demo-tab demo-tab-${kind}`}
          aria-selected={selected === kind}
          aria-controls={`demo-panel-${kind}`}
          tabIndex={selected === kind ? 0 : -1}
          onClick={() => onSelect(kind)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        >
          {title}
        </button>
      ))}
    </div>
  );
}
