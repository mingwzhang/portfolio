// The panels form a regular polygon seen from inside. The middle panel lies flat
// on the screen plane (z = 0), so it is drawn at its real size and stays sharp.
// The centre of the polygon is "radius" px in front of it, towards the viewer.
//
//   angle  = 360 / count
//   radius = (width + gap) / (2 * tan(angle / 2))
//
// Fewer than four panels cannot be laid out this way.
const MIN_PANELS = 4;

const radians = (degrees) => (degrees * Math.PI) / 180;

export function computeGeometry({ windowWidth, stageHeight, count, settings }) {
  const angle = 360 / Math.max(count, MIN_PANELS);
  const width = Math.round(Math.min((windowWidth * settings.panelWidthPercent) / 100, settings.panelMaxWidth));
  const height = Math.round((stageHeight * settings.panelHeightPercent) / 100);
  const gap = settings.panelGap;
  const radius = (width + gap) / (2 * Math.tan(radians(angle / 2)));
  // A side panel reaches at most (width + gap) towards the viewer, who must stay behind it.
  const perspective = Math.max((windowWidth * settings.perspectivePercent) / 100, (width + gap) * 1.2);

  // Where the inner edge of a side panel appears, to place the arrows in the gap.
  const edgeX = (width + gap) / 2 + (gap / 2) * Math.cos(radians(angle));
  const edgeZ = (gap / 2) * Math.sin(radians(angle));
  const screenGap = (edgeX * perspective) / (perspective - edgeZ) - width / 2;

  return { angle, width, height, radius, perspective, screenGap };
}

const aroundCentre = (radius, degrees) => `translateZ(${radius}px) rotateY(${degrees}deg) translateZ(${-radius}px)`;

export const ringTransform = (position, { radius, angle }) => aroundCentre(radius, position * angle);

export const panelTransform = (index, { radius, angle }, scaleY) =>
  `${aroundCentre(radius, -index * angle)} scaleY(${scaleY})`;
