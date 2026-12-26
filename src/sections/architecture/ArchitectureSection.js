import React from "react";
import SectionHeading from "../../shared/SectionHeading";
import GameplayArchitecture from "./GameplayArchitecture";

export default function ArchitectureSection() {
  return (
    <section
      id="architecture"
      className="portfolio-section portfolio-architecture-section"
      aria-labelledby="portfolio-architecture-heading"
    >
      <SectionHeading
        kicker="02 / BEHIND THE CODE"
        id="portfolio-architecture-heading"
        title={"Gameplay Architecture & Design Patterns"}
        intro="Engine-independent principles, practical decisions, and reusable approaches to gameplay development."
      />
      <GameplayArchitecture />
    </section>
  );
}
