// Shared by everything that is dragged with a finger.

const SLOP = 6; // px a finger travels before it counts as a drag
const HOLD = 3; // px after which the browser is told not to take the drag itself
const RECENT = 100; // ms of movement the lifting speed is taken from
const STOPPED = 80; // ms without movement: the finger had come to rest
const FASTEST = 4; // px per ms
const SEEK_BAR = 70; // px at the foot of a playing video

const zoomedIn = () => window.visualViewport?.scale > 1.01;

// One finger, on a page that is not zoomed in (that is the browser's to move).
export const oneFinger = (event) => event.touches.length === 1 && !zoomedIn();

// A started video's own seek bar.
export const onSeekBar = (target, touch) =>
  target.tagName === "VIDEO" && target.controls && touch.clientY > target.getBoundingClientRect().bottom - SEEK_BAR;

// "x" or "y" once the finger has travelled far enough to tell.
export const dragAxis = (dx, dy) => (Math.hypot(dx, dy) < SLOP ? null : Math.abs(dx) > Math.abs(dy) ? "x" : "y");

export function keepFromBrowser(event, dx, dy) {
  if (event.cancelable && Math.hypot(dx, dy) >= HOLD) event.preventDefault();
}

// Speed of the finger, in px per ms, when it is lifted.
export function createVelocity() {
  let samples = [];
  const limit = (value) => Math.max(-FASTEST, Math.min(FASTEST, value));
  return {
    add(x, y, time) {
      // The one before is always kept, for a busy phone that reports movements far apart.
      const recent = samples.filter((sample, i) => i === samples.length - 1 || time - sample.time <= RECENT);
      samples = [...recent, { x, y, time }];
    },
    at(time) {
      const first = samples[0];
      const last = samples[samples.length - 1];
      if (!first || first === last || time - last.time > STOPPED) return { x: 0, y: 0 };
      const passed = Math.max(last.time - first.time, 1);
      return { x: limit((last.x - first.x) / passed), y: limit((last.y - first.y) / passed) };
    },
  };
}

// The click a browser may still send after a drag must not press anything.
// It comes before the next touch, so a following tap is never lost.
export function swallowClick() {
  let timer = 0;
  const done = () => {
    clearTimeout(timer);
    window.removeEventListener("click", stop, true);
    window.removeEventListener("touchstart", done, true);
  };
  const stop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    done();
  };
  window.addEventListener("click", stop, true);
  window.addEventListener("touchstart", done, true);
  timer = setTimeout(done, 350);
}

// Follows one finger from its touch until it lifts. The listeners go on the thing
// touched, so they still hear it if the page redraws around it.
export function followFinger(target, { move, end, cancel }) {
  const stop = () => {
    target.removeEventListener("touchmove", move);
    target.removeEventListener("touchend", finish);
    target.removeEventListener("touchcancel", abandon);
  };
  const finish = (event) => {
    stop();
    end(event);
  };
  const abandon = () => {
    stop();
    cancel();
  };
  target.addEventListener("touchmove", move, { passive: false });
  target.addEventListener("touchend", finish, { passive: true });
  target.addEventListener("touchcancel", abandon, { passive: true });
  return abandon;
}
