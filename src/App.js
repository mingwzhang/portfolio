// App.js — the menu, the control room and the Developer ID card over it
import React, { useCallback, useEffect, useRef, useState } from "react";
import ParticleExplosion from "./components/effects/ParticleExplosion";
import NavBar from "./components/navigation/NavBar";
import AnimatedBackground from "./components/effects/AnimatedBackground";
import FloatingShapes from "./components/effects/FloatingShapes";
import EffectsToggle from "./components/effects/EffectsToggle";
import ResumeModal from "./components/resume-modal/ResumeModal";
import ControlRoom from "./components/control-room/ControlRoom";
import { panels } from "./components/control-room/config/panelRegistry";
import { controlRoomSettings } from "./components/control-room/config/controlRoomSettings";
import usePanelNavigation from "./components/control-room/hooks/usePanelNavigation";
import usePanelHistory, { restartOnReload } from "./components/control-room/hooks/usePanelHistory";
import DeveloperID from "./components/developer-id/DeveloperID";
import { developerIDSettings, developerIDStyle } from "./components/developer-id/config/developerIDSettings";
import { nameButton } from "./components/developer-id/hooks/useDeveloperIDAnimation";
import useIntroSequence, { shouldPlayIntro } from "./components/developer-id/hooks/useIntroSequence";

// Once per page load, before anything reads the address.
restartOnReload();

// The panel behind the card when the address names no section.
const homeIndex = Math.max(
  panels.findIndex((panel) => panel.id === developerIDSettings.introPanel),
  0,
);

function App() {
  const [effectsPaused, setEffectsPaused] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  // Static public asset: available locally and from GitHub Pages without a sign-in.
  const resumeUrl = `${process.env.PUBLIC_URL}/resume/Mingwei_Zhang_Resume.pdf?v=f0a11908ec35`;
  const [resumeOpen, setResumeOpen] = useState(false);
  const openResume = useCallback(() => setResumeOpen(true), []);
  const closeResume = useCallback(() => setResumeOpen(false), []);

  const [playIntro] = useState(() => shouldPlayIntro(panels));
  const navigation = usePanelNavigation(panels, controlRoomSettings, {
    home: homeIndex,
    stepsBack: playIntro ? developerIDSettings.introTurnSteps : 0,
  });
  const { card, view, show, arrive, openCard, closeCard } = navigation;
  const introPlaying = useIntroSequence(playIntro, homeIndex, arrive, developerIDSettings);
  const cardOpen = card && !introPlaying;
  const cardScroll = useRef(null);
  const [navHeight, setNavHeight] = useState(0);
  usePanelHistory(panels, view, show);

  useEffect(() => setResumeOpen(false), [view]);

  // Closed by keyboard, the focus goes to the button that opens the card again.
  const dismissCard = useCallback(
    (byKeyboard) => {
      if (byKeyboard) nameButton()?.focus({ preventScroll: true });
      closeCard();
    },
    [closeCard],
  );

  return (
    <div
      className={`portfolio-app control-room-mode${effectsPaused ? " effects-paused" : ""}${
        cardOpen ? " developer-id-open" : ""
      }`}
      style={{ ...developerIDStyle, "--nav-height": `${navHeight}px` }}
    >
      {controlRoomSettings.enableBackgroundEffects && (
        <>
          <AnimatedBackground paused={effectsPaused} />
          <FloatingShapes />
          <EffectsToggle paused={effectsPaused} onToggle={() => setEffectsPaused((previous) => !previous)} />
        </>
      )}
      <NavBar
        items={panels}
        activeId={view}
        cardOpen={cardOpen}
        onNavigate={show}
        onNameClick={(event) => (cardOpen ? dismissCard(event.detail === 0) : openCard())}
        onHeightChange={setNavHeight}
        onResumeClick={openResume}
      />

      <main>
        <ControlRoom panels={panels} navigation={navigation} covered={card} overlayRef={cardScroll} />
      </main>
      <DeveloperID
        open={cardOpen}
        scrollRef={cardScroll}
        onClose={dismissCard}
        onNavigate={show}
        onResumeClick={openResume}
      />

      <ResumeModal open={resumeOpen} onClose={closeResume} resumeUrl={resumeUrl} />
      <ParticleExplosion />
    </div>
  );
}

export default App;
