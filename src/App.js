// App.js — portfolio page structure and homepage content
import React, { useCallback, useState } from "react";
import ParticleExplosion from "./components/effects/ParticleExplosion";
import InteractiveDemo from "./sections/interactive/InteractiveDemo";
import ContactForm from "./sections/contact/ContactForm";
import NavBar from "./components/navigation/NavBar";
import AnimatedBackground from "./components/effects/AnimatedBackground";
import FloatingShapes from "./components/effects/FloatingShapes";
import EffectsToggle from "./components/navigation/EffectsToggle";
import VideoCarousel from "./sections/projects/VideoCarousel";
import GameplayArchitecture from "./sections/architecture/GameplayArchitecture";
import AboutMe from "./sections/about/AboutMe";
import SkillsEducation from "./sections/skills/SkillsEducation";
import TopButton from "./components/navigation/TopButton";
import Hero from "./sections/hero/Hero";
import ResumeModal from "./components/common/ResumeModal";
import { skills } from "./data/skills";
import SectionHeading from "./components/common/SectionHeading";

function App() {
  const [effectsPaused, setEffectsPaused] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  // Static public asset: available locally and from GitHub Pages without a sign-in.
  const resumeUrl = `${process.env.PUBLIC_URL}/resume/Mingwei_Zhang_Resume.pdf?v=b50a46a85478`;
  const [resumeOpen, setResumeOpen] = useState(false);
  const openResume = useCallback(() => setResumeOpen(true), []);
  const closeResume = useCallback(() => setResumeOpen(false), []);

  return (
    <div className={`portfolio-v2${effectsPaused ? " effects-paused" : ""}`}>
      <TopButton />
      <AnimatedBackground paused={effectsPaused} />
      <FloatingShapes />
      <EffectsToggle paused={effectsPaused} onToggle={() => setEffectsPaused((previous) => !previous)} />
      <NavBar onResumeClick={openResume} />

      <main id="home" className="portfolio-main">
        <Hero onResumeClick={openResume} />

        <AboutMe />

        <section id="projects" className="portfolio-section portfolio-featured-section" aria-labelledby="portfolio-projects-heading">
          <SectionHeading
            kicker="01 / SELECTED WORK"
            id="portfolio-projects-heading"
            title="Featured Projects"
            intro="Explore game footage, my role and contributions, and links to each release."
          />
          <VideoCarousel />
        </section>

        <section id="architecture" className="portfolio-section portfolio-architecture-section" aria-labelledby="portfolio-architecture-heading">
          <SectionHeading
            kicker="02 / BEHIND THE CODE"
            id="portfolio-architecture-heading"
            title={"Gameplay Architecture & Design Patterns"}
            intro="Engine-independent principles, practical decisions, and reusable approaches to gameplay development."
          />
          <GameplayArchitecture />
        </section>

        <section id="skills-section" className="portfolio-section portfolio-skills-section" aria-labelledby="portfolio-skills-heading">
          <SectionHeading
            kicker="03 / TECHNICAL BACKGROUND"
            id="portfolio-skills-heading"
            title={"Skills & Education"}
            intro="Programming languages, game engines, development tools, and education."
          />
          <SkillsEducation skills={skills} />
        </section>

        <InteractiveDemo />

        <section id="contact" className="portfolio-section portfolio-contact-section" aria-labelledby="portfolio-contact-heading">
          <SectionHeading
            kicker="05 / GET IN TOUCH"
            id="portfolio-contact-heading"
            title="Contact"
            intro="Feel free to reach out about software engineering, gameplay development, or collaboration."
          />
          <div className="portfolio-contact-actions">
            <a href="mailto:mingw.zhang123@gmail.com" className="portfolio-action">Email</a>
            <a href="https://www.linkedin.com/in/mingwei-zhang1/" className="portfolio-action" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>
          <ContactForm />
        </section>
      </main>

      <ResumeModal open={resumeOpen} onClose={closeResume} resumeUrl={resumeUrl} />
      <ParticleExplosion />
      <footer className="footer-note portfolio-footer">
        © {new Date().getFullYear()} Mingwei Zhang — Built with React.
      </footer>
    </div>
  );
}

export default App;
