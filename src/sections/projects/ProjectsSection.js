import React, { useRef } from "react";
import SectionHeading from "../../shared/SectionHeading";
import VideoCarousel from "./VideoCarousel";
import useHideFloatingButtons from "../../shared/useHideFloatingButtons";

export default function ProjectsSection() {
  const section = useRef(null);
  useHideFloatingButtons(section);

  return (
    <section
      ref={section}
      id="projects"
      className="portfolio-section portfolio-featured-section"
      aria-labelledby="portfolio-projects-heading"
    >
      <SectionHeading
        kicker="01 / SELECTED WORK"
        id="portfolio-projects-heading"
        title="Featured Projects"
        intro="Explore game footage, my role and contributions, and links to each release."
      />
      <VideoCarousel />
    </section>
  );
}
