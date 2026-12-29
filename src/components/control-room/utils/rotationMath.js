// "position" counts panels turned from the start and never wraps, so that going
// past the last panel keeps turning the same way. The panel index does wrap.

export const wrapIndex = (value, count) => ((value % count) + count) % count;

// Panels to turn from one index to another, the short way. Exactly half way goes forward.
export function shortestSteps(from, to, count) {
  const forward = wrapIndex(to - from, count);
  return forward > count / 2 ? forward - count : forward;
}

// Indexes to draw: each position passed through, plus one neighbour on each side.
export function panelsInView(low, high, count) {
  const inView = new Set();
  for (let position = low - 1; position <= high + 1; position += 1) inView.add(wrapIndex(position, count));
  return inView;
}

export function turnDuration(steps, settings) {
  const duration = settings.rotationDuration + (Math.abs(steps) - 1) * settings.extraStepDuration;
  return Math.min(duration, settings.maxRotationDuration);
}
