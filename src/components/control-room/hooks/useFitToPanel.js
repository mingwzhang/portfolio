// Shrinks a section a little when that is enough to show all of it without
// scrolling. The design is not rearranged: it is the same section, drawn smaller.
// A section that already fits, or is too long to fit, stays at full size.
import { useLayoutEffect } from "react";

function fittingScale(scroller, content, minimum) {
  const fits = (scale) => {
    content.style.zoom = scale;
    let height = content.offsetHeight;
    // Text still being typed: count the height it will end up with.
    content.querySelectorAll("[data-fit-full]").forEach((full) => {
      height += full.firstElementChild.offsetHeight - full.previousElementSibling.offsetHeight;
    });
    return height * scale <= scroller.clientHeight;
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
      const scale = fittingScale(scroller, content, minimum);
      content.style.zoom = scale === 1 ? "" : scale;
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
    };
  }, [contentRef, minimum]);
}
