// App.js — portfolio page structure and homepage content
import React, { useCallback, useEffect, useState } from "react";
import ParticleExplosion from "./components/effects/ParticleExplosion";
import NavBar from "./components/navigation/NavBar";
import AnimatedBackground from "./components/effects/AnimatedBackground";
import FloatingShapes from "./components/effects/FloatingShapes";
import EffectsToggle from "./components/effects/EffectsToggle";
import TopButton from "./components/navigation/TopButton";
import Intro from "./sections/intro/Intro";
import ResumeModal from "./components/resume-modal/ResumeModal";
import ControlRoom from "./components/control-room/ControlRoom";
import { panels } from "./components/control-room/config/panelRegistry";
import { controlRoomSettings } from "./components/control-room/config/controlRoomSettings";
import usePanelNavigation from "./components/control-room/hooks/usePanelNavigation";
import usePanelHistory from "./components/control-room/hooks/usePanelHistory";

function App() {
  const [effectsPaused, setEffectsPaused] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  // Static public asset: available locally and from GitHub Pages without a sign-in.
  const resumeUrl = `${process.env.PUBLIC_URL}/resume/Mingwei_Zhang_Resume.pdf?v=f0a11908ec35`;
  const [resumeOpen, setResumeOpen] = useState(false);
  const openResume = useCallback(() => setResumeOpen(true), []);
  const closeResume = useCallback(() => setResumeOpen(false), []);

  // The introduction shows first; the sections are screens in the control room.
  const navigation = usePanelNavigation(panels, controlRoomSettings);
  const { open: inRoom, activeId, show } = navigation;
  usePanelHistory(panels, activeId, show);
  // The room is built on the first visit and then kept, with everything in it.
  const [entered, setEntered] = useState(inRoom);
  const [navHeight, setNavHeight] = useState(0);
  if (inRoom && !entered) setEntered(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setResumeOpen(false);
  }, [inRoom]);

  return (
    <div
      className={`portfolio-app${effectsPaused ? " effects-paused" : ""}${inRoom ? " control-room-mode" : ""}`}
      style={{ "--nav-height": `${navHeight}px` }}
    >
      {!inRoom && <TopButton />}
      {controlRoomSettings.enableBackgroundEffects && (
        <>
          <AnimatedBackground paused={effectsPaused} />
          <FloatingShapes />
          <EffectsToggle paused={effectsPaused} onToggle={() => setEffectsPaused((previous) => !previous)} />
        </>
      )}
      <NavBar
        items={panels}
        activeId={activeId}
        onNavigate={show}
        onHeightChange={setNavHeight}
        onResumeClick={openResume}
      />

      <main id="home" className="portfolio-main is-intro" hidden={inRoom}>
        <Intro onResumeClick={openResume} onNavigate={show} />
      </main>
      {entered && <ControlRoom panels={panels} navigation={navigation} />}

      <ResumeModal open={resumeOpen} onClose={closeResume} resumeUrl={resumeUrl} />
      <ParticleExplosion />
      {!inRoom && (
        <footer className="footer-note portfolio-footer">
          © {new Date().getFullYear()} Mingwei Zhang — Built with React.
        </footer>
      )}
    </div>
  );
}

export default App;
