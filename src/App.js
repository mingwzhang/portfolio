// App.js — portfolio page structure and homepage content
import React, { useCallback, useState } from "react";
import ParticleExplosion from "./components/effects/ParticleExplosion";
import InteractiveDemo from "./sections/interactive-demo/InteractiveDemo";
import NavBar from "./components/navigation/NavBar";
import AnimatedBackground from "./components/effects/AnimatedBackground";
import FloatingShapes from "./components/effects/FloatingShapes";
import EffectsToggle from "./components/effects/EffectsToggle";
import AboutMe from "./sections/about/AboutMe";
import TopButton from "./components/navigation/TopButton";
import Intro from "./sections/intro/Intro";
import ResumeModal from "./components/resume-modal/ResumeModal";
import ProjectsSection from "./sections/projects/ProjectsSection";
import ArchitectureSection from "./sections/architecture/ArchitectureSection";
import SkillsSection from "./sections/skills-education/SkillsSection";
import ContactSection from "./sections/contact/ContactSection";

function App() {
  const [effectsPaused, setEffectsPaused] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  // Static public asset: available locally and from GitHub Pages without a sign-in.
  const resumeUrl = `${process.env.PUBLIC_URL}/resume/Mingwei_Zhang_Resume.pdf?v=9ffa18a20e2a`;
  const [resumeOpen, setResumeOpen] = useState(false);
  const openResume = useCallback(() => setResumeOpen(true), []);
  const closeResume = useCallback(() => setResumeOpen(false), []);

  return (
    <div className={`portfolio-app${effectsPaused ? " effects-paused" : ""}`}>
      <TopButton />
      <AnimatedBackground paused={effectsPaused} />
      <FloatingShapes />
      <EffectsToggle paused={effectsPaused} onToggle={() => setEffectsPaused((previous) => !previous)} />
      <NavBar onResumeClick={openResume} />

      <main id="home" className="portfolio-main">
        <Intro onResumeClick={openResume} />

        <AboutMe />

        <ProjectsSection />

        <ArchitectureSection />

        <SkillsSection />

        <InteractiveDemo />

        <ContactSection />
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
