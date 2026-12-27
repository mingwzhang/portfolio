import React from "react";
import SectionHeading from "../../shared/SectionHeading";
import SkillsEducation from "./SkillsEducation";
import { skills } from "./skillsData";

export default function SkillsSection() {
  return (
    <section
      id="skills-section"
      className="portfolio-section portfolio-skills-section"
      aria-labelledby="portfolio-skills-heading"
    >
      <SectionHeading
        kicker="03 / TECHNICAL BACKGROUND"
        id="portfolio-skills-heading"
        title={"Skills & Education"}
        intro="Programming languages, game engines, web and cloud, development tools, and education."
      />
      <SkillsEducation skills={skills} />
    </section>
  );
}
