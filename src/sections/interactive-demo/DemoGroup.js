import React from "react";

// A framed panel with a title bar, so visitors can tell the parts of this section apart.
export default function DemoGroup({ kind, title, note, children }) {
  return (
    <div className={`demo-group demo-group-${kind}`} role="group" aria-labelledby={`demo-group-${kind}`}>
      <div className="demo-group-header">
        <span className="demo-group-title" id={`demo-group-${kind}`}>
          {title}
        </span>
        {note && <p>{note}</p>}
      </div>
      <div className="demo-group-body">{children}</div>
    </div>
  );
}
