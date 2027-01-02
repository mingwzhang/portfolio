import React from "react";

export default function ControlRoomIndicators({ panels, activeId, onSelect }) {
  return (
    <div className="control-room-indicators" role="group" aria-label="Choose a section">
      {panels.map((panel) => (
        <button
          type="button"
          key={panel.id}
          className="control-room-dot"
          onClick={() => onSelect(panel.id)}
          aria-label={panel.title}
          aria-current={panel.id === activeId ? "true" : undefined}
          title={panel.title}
        />
      ))}
    </div>
  );
}
