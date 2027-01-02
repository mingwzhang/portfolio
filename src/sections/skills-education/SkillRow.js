import React, { useCallback, useEffect, useRef, useState } from "react";

// One row of skill icons. Arrows appear only on the side that has more to show.
function SkillRow({ label, children }) {
  const row = useRef(null);
  const [more, setMore] = useState({ left: false, right: false });

  const update = useCallback(() => {
    const element = row.current;
    const end = element.scrollWidth - element.clientWidth;
    setMore({ left: element.scrollLeft > 2, right: element.scrollLeft < end - 2 });
  }, []);

  useEffect(() => {
    update();
    // The row changes width when the window is resized or the phone is turned.
    if (!window.ResizeObserver) return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(row.current);
    return () => observer.disconnect();
  }, [update]);

  const scroll = (direction) =>
    row.current.scrollBy({ left: direction * row.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className="skill-row">
      {more.left && (
        <button type="button" className="skill-row-arrow left" aria-label={`Scroll ${label} left`} onClick={() => scroll(-1)}>
          ‹
        </button>
      )}
      {/* A row with more to show can take focus, so the arrow keys scroll it. */}
      <div
        ref={row}
        className="skill-icon-row"
        onScroll={update}
        {...(more.left || more.right ? { tabIndex: 0, role: "group", "aria-label": label } : null)}
      >
        {children}
      </div>
      {more.right && (
        <button type="button" className="skill-row-arrow right" aria-label={`Scroll ${label} right`} onClick={() => scroll(1)}>
          ›
        </button>
      )}
    </div>
  );
}

export default SkillRow;
