// Everything adjustable about the Developer ID card. Times are in ms.
export const developerIDSettings = {
  // Opening visit
  introPanel: "projects", // panel behind the card when the address names none (the first panel if missing)
  introTurnSteps: 1, // panels the room turns before stopping there
  introTurnDuration: 600,
  introCardDelay: 350, // from the start of the turn until the card comes down

  // Coming down from above the screen
  openDuration: 420,
  openEasing: "cubic-bezier(0.16, 1, 0.3, 1)", // slows gently, no overshoot
  slideExtra: 24, // px above the screen that it starts
  glowDuration: 220, // border light on arrival

  // Shrinking into the name button
  closeDuration: 420,
  closeEasing: "cubic-bezier(0.6, 0, 0.3, 1)",
  closeFadeAt: 0.55, // point of the movement (0 to 1) ...
  closeFadeOpacity: 0.8, // ... where the card still has this much of its opacity
  buttonFlashDuration: 450,

  // Look
  cardWidth: 880, // px, widest
  dimColor: "rgba(2, 8, 14, 0.56)", // over the room
  blur: 3, // px, over the room
  dimDuration: 250,
};

// The look settings as CSS variables, for developer-id.css.
export const developerIDStyle = {
  "--id-width": `${developerIDSettings.cardWidth}px`,
  "--id-dim": developerIDSettings.dimColor,
  "--id-blur": `${developerIDSettings.blur}px`,
  "--id-fade": `${developerIDSettings.dimDuration}ms`,
};
