import React from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export function ControlRoomArrow({ direction, title, onClick, style }) {
  const previous = direction < 0;
  const Icon = previous ? FiChevronLeft : FiChevronRight;
  return (
    <button
      type="button"
      className={`control-room-arrow ${previous ? "is-previous" : "is-next"}`}
      onClick={() => onClick(direction)}
      aria-label={`${previous ? "Previous" : "Next"} section: ${title}`}
      title={title}
      style={style}
    >
      <Icon aria-hidden="true" size={24} />
    </button>
  );
}
