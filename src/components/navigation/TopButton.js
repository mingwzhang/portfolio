import React from "react";
import { FaChevronUp } from "react-icons/fa";

export default function TopButton({ onClick, label = "Back to top" }) {
  return (
    <button type="button" className="scroll-top-btn show" onClick={onClick} aria-label={label}>
      <FaChevronUp aria-hidden="true" />
    </button>
  );
}
