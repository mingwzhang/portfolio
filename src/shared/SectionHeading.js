import React from "react";

export default function SectionHeading({ kicker, id, title, intro }) {
  return (
    <div className="portfolio-section-heading">
      <span className="portfolio-kicker">{kicker}</span>
      <h2 id={id} className="pixel-text pixel-bold-title">
        {title}
      </h2>
      <p>{intro}</p>
    </div>
  );
}
