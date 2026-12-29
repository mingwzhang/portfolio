import React from "react";
import { FaChevronUp } from "react-icons/fa";

export default function TopButton() {
  const scrollToTop = () => {
    const home = document.getElementById("home");
    if (home) {
      home.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <button type="button" className="scroll-top-btn show" onClick={scrollToTop} aria-label="Back to top">
      <FaChevronUp aria-hidden="true" />
    </button>
  );
}
