// Shrinks a section a little when that is enough to show all of it without
// scrolling. The design is not rearranged: it is the same section, drawn smaller.
// A section that already fits, or is too long to fit, stays at full size.
import { useLayoutEffect } from "react";

// The height the section has, or will have once any typing has finished.
function finalHeight(content) {
  let height = content.offsetHeight;
  content.querySelectorAll("[data-fit-full]").forEach((full) => {
    height += full.firstElementChild.offsetHeight - full.previousElementSibling.offsetHeight;
  });
  return height;
}

function fittingScale(scroller, content, minimum) {
  const fits = (scale) => {
    content.style.zoom = scale;
    return finalHeight(content) * scale <= scroller.clientHeight;
  };
  if (fits(1) || !fits(minimum)) return 1;
  let low = minimum;
  let high = 1;
  for (let step = 0; step < 6; step += 1) {
    const middle = (low + high) / 2;
    if (fits(middle)) low = middle;
    else high = middle;
  }
  return Math.floor(low * 100) / 100;
}

export default function useFitToPanel(contentRef, minimum) {
  useLayoutEffect(() => {
    const content = contentRef.current;
    const scroller = content.parentElement;
    if (!window.ResizeObserver || !window.CSS?.supports?.("zoom", "0.5")) return undefined;

    let frame = 0;
    let used = false;
    let fittedSize = "";
    const fit = () => {
      const size = `${scroller.clientWidth}x${scroller.clientHeight}`;
      // Once the visitor has used the section, opening or switching something in it
      // must not change its size. Only a new panel size does.
      if (used && size === fittedSize) return;
      // A phone keyboard changes the height while someone is typing.
      const focused = document.activeElement;
      if (content.contains(focused) && focused.matches("input, textarea")) return;
      fittedSize = size;
      content.style.removeProperty("--fit-spare");
      const scale = fittingScale(scroller, content, minimum);
      content.style.zoom = scale === 1 ? "" : scale;
      // Half of the room left over, for a section that wants to sit in the middle.
      const spare = Math.floor((scroller.clientHeight / scale - finalHeight(content)) / 2);
      if (spare > 0) content.style.setProperty("--fit-spare", `${spare}px`);
    };
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };
    const markUsed = () => {
      used = true;
    };

    content.addEventListener("pointerdown", markUsed);
    content.addEventListener("keydown", markUsed);
    const observer = new ResizeObserver(later);
    observer.observe(scroller);
    observer.observe(content);
    fit();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      content.removeEventListener("pointerdown", markUsed);
      content.removeEventListener("keydown", markUsed);
      content.style.zoom = "";
      content.style.removeProperty("--fit-spare");
    };
  }, [contentRef, minimum]);
}
