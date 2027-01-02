import { useEffect } from "react";

// Controls that are on screen right now, from every section that uses this.
const visible = new Set();
const mark = () => document.body.classList.toggle("project-controls-visible", visible.size > 0);

// While a project's controls are on screen, mark the page so that the floating
// buttons can be hidden, which would otherwise sit on top of them.
export default function useHideFloatingButtons(sectionRef) {
  useEffect(() => {
    if (!window.IntersectionObserver) return undefined;
    const controls = sectionRef.current.querySelectorAll(".featured-picker-row, .featured-video-controls");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
      mark();
    });
    controls.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      controls.forEach((element) => visible.delete(element));
      mark();
    };
  }, [sectionRef]);
}
