// Everything adjustable about the control room.
export const controlRoomSettings = {
  // Size and shape
  panelWidthPercent: 68, // middle panel width, % of the window width
  panelMaxWidth: 1400, // px
  panelHeightPercent: 93, // panel height, % of the space between the menu and the dots
  panelGap: 66, // px between neighbouring panel edges, measured around the ring
  perspectivePercent: 75, // viewing distance, % of the window width; smaller = stronger 3D
  sidePanelHeightScale: 0.9, // height of the side panels compared with the middle one (0 to 1)

  // Smallest a section may be drawn so that it fits its panel without scrolling.
  // Sections that would need to be smaller scroll as usual. 1 = never shrink.
  fitMinimum: 0.7,

  // Look (these may also be set per panel in panelRegistry.js)
  adjacentPanelOpacity: 0.8, // side panels, 0 to 1
  adjacentPanelBrightness: 0.72, // side panels, 0 to 1
  borderWidth: 2, // px
  borderColor: "rgba(72, 232, 236, 0.78)",
  glowSize: 18, // px of cyan glow around the panel
  panelBackground: "rgba(10, 18, 26, 0.95)",

  // Movement
  rotationDuration: 600, // ms for one panel
  extraStepDuration: 140, // ms added for each further panel in one jump
  maxRotationDuration: 900, // ms
  rotationEasing: "cubic-bezier(0.4, 0, 0.2, 1)",

  // Scrolling
  scrollEase: 40, // ms; how softly a wheel notch or key press settles (0 to 100, smaller = sharper)
  wheelNotch: 50, // px; wheel steps this large are eased, smaller ones (touchpads) are applied at once
  lineStep: 40, // px for an arrow key, or for a wheel that reports lines
  pageShare: 0.875, // of the panel height, for Page Up, Page Down and Space
  flingFriction: 325, // ms; how long a finger flick outside the panel carries on

  // Controls
  arrowSize: 46, // px, side arrows
  arrowPlacement: "auto", // "auto" (in the gaps when they are wide enough), "gap" or "bar" (beside the dots)
  indicatorSize: 12, // px, each position dot
  swipeMinDistance: 60, // px sideways before a swipe counts
  swipeDirectionRatio: 1.8, // how much more sideways than vertical a swipe must be
  swipeMaxDuration: 800, // ms

  // Switches
  showNavigationArrows: true,
  showPositionIndicators: true,
  clickableSidePanels: true,
  enableKeyboardNavigation: true,
  enableSwipeNavigation: true,
  enableRotationAnimation: true,
  enableBackgroundEffects: true, // moving stars and shapes

  // Changes for narrower windows. The first entry whose maxWidth (px) fits is used.
  breakpoints: [
    {
      maxWidth: 640,
      panelWidthPercent: 94,
      panelGap: 8,
      sidePanelHeightScale: 0.95,
      panelHeightPercent: 100,
      fitMinimum: 0.77, // keeps form text at least 16px
    },
    { maxWidth: 1100, panelWidthPercent: 82, panelGap: 36, panelHeightPercent: 96 },
  ],
};

export function settingsFor(windowWidth, settings = controlRoomSettings) {
  const match = settings.breakpoints.find((point) => windowWidth <= point.maxWidth);
  return match ? { ...settings, ...match } : settings;
}
