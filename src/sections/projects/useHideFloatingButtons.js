import { useEffect } from "react";

// While the project controls are on screen, mark the page so that small screens
// can hide the floating buttons, which would otherwise sit on top of them.
export default function useHideFloatingButtons(sectionRef) {
  useEffect(() => {
    if (!window.IntersectionObserver) return undefined;
    const controls = sectionRef.current.querySelectorAll(".featured-picker-row, .featured-video-controls");
    const visible = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
      document.body.classList.toggle("project-controls-visible", visible.size > 0);
    });
    controls.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      document.body.classList.remove("project-controls-visible");
    };
  }, [sectionRef]);
}
