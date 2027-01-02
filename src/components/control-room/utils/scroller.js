// Moves one scrolling area at a time. A touchpad's small steps are applied at once,
// so they feel as the system sends them. A wheel notch is eased, and further notches
// move the goal of the same movement instead of starting another one.
// Nothing runs while nothing is moving.

export default function createScroller({ scrollEase, flingFriction, axis = "y" }) {
  const offset = axis === "x" ? "scrollLeft" : "scrollTop";
  let element = null;
  let frame = 0;
  let goal = 0;
  let position = 0;
  let written = 0; // what the area reported after the last step
  let speed = 0; // px per ms, after a finger lets go
  let carry = 0; // parts of a pixel not applied yet
  let last = 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    speed = 0;
  };
  const most = () =>
    axis === "x" ? element.scrollWidth - element.clientWidth : element.scrollHeight - element.clientHeight;
  const limit = (value) => Math.min(Math.max(value, 0), most());

  const tick = (now) => {
    const passed = Math.min(Math.max(now - last, 0), 64) || 16;
    last = now;
    // Something else moved it (scroll bar, a button, the keyboard): that wins.
    if (Math.abs(element[offset] - written) > 2) return stop();
    if (speed) {
      speed *= Math.exp(-passed / flingFriction);
      position = limit(position + speed * passed);
      goal = position;
      // Stops when slow enough, or at either end.
      if (Math.abs(speed) < 0.03 || position === limit(position + speed)) speed = 0;
    } else {
      position += (goal - position) * (1 - Math.exp(-passed / scrollEase));
      if (Math.abs(goal - position) < 0.5) position = goal;
    }
    element[offset] = position;
    written = element[offset];
    frame = speed || position !== goal ? requestAnimationFrame(tick) : 0;
  };

  const use = (node) => {
    if (node === element) return;
    stop();
    carry = 0;
    element = node;
  };
  const start = () => {
    position = written = element[offset];
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  return {
    stop,
    speed: () => Math.abs(speed),
    by(node, distance, eased) {
      use(node);
      if (!eased) {
        stop();
        const wanted = node[offset] + distance + carry;
        node[offset] = wanted;
        const missed = wanted - node[offset];
        carry = Math.abs(missed) < 1 ? missed : 0;
        return;
      }
      if (speed) stop();
      // Turning back drops what was still to come.
      const onward = frame && (goal - position) * distance > 0;
      goal = limit((onward ? goal : node[offset]) + distance);
      if (!frame) start();
    },
    fling(node, velocity) {
      use(node);
      stop();
      speed = velocity;
      start();
    },
  };
}
