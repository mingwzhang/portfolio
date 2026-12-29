// Moves one scrolling area at a time. A touchpad's small steps are applied at once,
// so they feel as the system sends them. A wheel notch is eased, and further notches
// move the goal of the same movement instead of starting another one.
// Nothing runs while nothing is moving.

export default function createScroller({ scrollEase, flingFriction }) {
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
  const limit = (value) => Math.min(Math.max(value, 0), element.scrollHeight - element.clientHeight);

  const tick = (now) => {
    const passed = Math.min(Math.max(now - last, 0), 64) || 16;
    last = now;
    // Something else moved it (scroll bar, a button, the keyboard): that wins.
    if (Math.abs(element.scrollTop - written) > 2) return stop();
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
    element.scrollTop = position;
    written = element.scrollTop;
    frame = speed || position !== goal ? requestAnimationFrame(tick) : 0;
  };

  const use = (node) => {
    if (node === element) return;
    stop();
    carry = 0;
    element = node;
  };
  const start = () => {
    position = written = element.scrollTop;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  return {
    stop,
    by(node, distance, eased) {
      use(node);
      if (!eased) {
        stop();
        const wanted = node.scrollTop + distance + carry;
        node.scrollTop = wanted;
        const missed = wanted - node.scrollTop;
        carry = Math.abs(missed) < 1 ? missed : 0;
        return;
      }
      if (speed) stop();
      // Turning back drops what was still to come.
      const onward = frame && (goal - position) * distance > 0;
      goal = limit((onward ? goal : node.scrollTop) + distance);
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
