import React from "react";
import { FaChevronUp } from "react-icons/fa";

// Scrolls the page to the top, or does what "onClick" says instead.
export default function TopButton({ onClick, label = "Back to top" }) {
  const scrollToTop = () => {
    const home = document.getElementById("home");
    if (home) {
      home.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <button type="button" className="scroll-top-btn show" onClick={onClick || scrollToTop} aria-label={label}>
      <FaChevronUp aria-hidden="true" />
    </button>
  );
}
