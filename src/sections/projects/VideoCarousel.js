import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { projects } from "./projectsData";
import useSwipeSlide from "../../shared/useSwipeSlide";

const PlayIcon = () => (
  <span aria-hidden="true">
    <svg width="26" height="26" viewBox="0 0 24 24" focusable="false" style={{ display: "block" }}>
      <path d="M8 4.5L19 12L8 19.5Z" fill="currentColor" />
    </svg>
  </span>
);

const prefersReducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Slides the project buttons between their row and grid heights.
const slideHeight = (element, from, to, options) =>
  element.animate([{ height: `${from}px` }, { height: `${to}px` }], {
    duration: 380,
    easing: "cubic-bezier(.22, 1, .36, 1)",
    ...options,
  });

function VideoCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  // Once playback starts, keep native controls available during pauses and seeking.
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [isTouchingVideoControls, setIsTouchingVideoControls] = useState(false);
  const videoRef = useRef(null);
  const tabRefs = useRef([]);
  const pickerRef = useRef(null);
  // The project buttons start as one scrolling row and can be opened into a grid.
  const [showAll, setShowAll] = useState(false);
  const [rowEnds, setRowEnds] = useState({ start: true, end: false });
  const slideFrom = useRef(null);
  const sliding = useRef(false);
  const drag = useRef(null);
  const justDragged = useRef(false);
  const pointerStart = useRef(null);
  const justSwiped = useRef(false);
  const resumeAfterSeek = useRef(false);
  const current = projects[currentIndex];
  const getPreviewImage = (project) => `${process.env.PUBLIC_URL}/${project.image}`;

  // Keep the selected project visible in the row. Scrolls only the row, never the page.
  useEffect(() => {
    const picker = pickerRef.current;
    const tab = tabRefs.current[currentIndex];
    if (!picker?.scrollTo || !tab) return;
    picker.scrollTo({
      left: tab.offsetLeft - (picker.clientWidth - tab.offsetWidth) / 2,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [currentIndex, showAll]);

  // Grey out a side arrow when the row cannot scroll further that way.
  const updateRowEnds = () => {
    const picker = pickerRef.current;
    if (!picker) return;
    const start = picker.scrollLeft <= 2;
    const end = picker.scrollLeft + picker.clientWidth >= picker.scrollWidth - 2;
    setRowEnds((previous) => (previous.start === start && previous.end === end ? previous : { start, end }));
  };

  useEffect(() => {
    updateRowEnds();
    window.addEventListener("resize", updateRowEnds);
    return () => window.removeEventListener("resize", updateRowEnds);
  }, [showAll]);

  const scrollRow = (direction) => {
    const picker = pickerRef.current;
    picker?.scrollBy?.({
      left: direction * picker.clientWidth * 0.8,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  // Slide open after the grid has been laid out.
  useLayoutEffect(() => {
    const picker = pickerRef.current;
    const from = slideFrom.current;
    slideFrom.current = null;
    if (!showAll || from === null || !picker?.animate || prefersReducedMotion()) return;
    sliding.current = true;
    picker.style.overflow = "hidden";
    picker.style.gridAutoRows = "max-content"; // Rows are revealed, not squeezed.
    const finish = () => {
      picker.style.overflow = "";
      picker.style.gridAutoRows = "";
      sliding.current = false;
    };
    slideHeight(picker, from, picker.offsetHeight).onfinish = finish;
  }, [showAll]);

  const toggleShowAll = (event) => {
    const picker = pickerRef.current;
    if (!picker || sliding.current) return;
    if (!showAll) {
      slideFrom.current = picker.offsetHeight;
      setShowAll(true);
      return;
    }
    if (!picker.animate || prefersReducedMotion()) {
      setShowAll(false);
      return;
    }
    const row = picker.parentElement;
    const button = event.currentTarget;
    const from = picker.offsetHeight;
    const buttonTop = button.getBoundingClientRect().top;
    // The grid may sit in a scrolling panel rather than the page itself.
    const scroller = picker.closest(".control-room-scroller");
    // If the top of the grid is off screen, the row would end up off screen too.
    const keepButtonStill = row.getBoundingClientRect().top < (scroller?.getBoundingClientRect().top ?? 0);

    // Switch to the row first, then close the space, so nothing changes at the end.
    picker.classList.remove("expanded");
    row.classList.remove("expanded");
    const to = picker.offsetHeight;
    const tab = tabRefs.current[currentIndex];
    picker.scrollLeft = tab.offsetLeft - (picker.clientWidth - tab.offsetWidth) / 2;
    setShowAll(false);

    sliding.current = true;
    picker.style.overflow = "hidden";
    // Hold the buttons at their final height, so they do not stretch with the space.
    const buttons = tabRefs.current.filter(Boolean);
    const buttonHeight = `${tab.offsetHeight}px`;
    buttons.forEach((element) => (element.style.height = buttonHeight));
    slideHeight(picker, from, to).onfinish = () => {
      picker.style.overflow = "";
      buttons.forEach((element) => (element.style.height = ""));
      sliding.current = false;
    };
    if (keepButtonStill) {
      // Move the page with the closing space, so the pressed button stays put.
      const follow = () => {
        (scroller || window).scrollBy({ top: button.getBoundingClientRect().top - buttonTop, behavior: "instant" });
        if (sliding.current) requestAnimationFrame(follow);
      };
      follow();
    }
  };

  // Touch screens scroll the row natively; this adds dragging with a mouse.
  const startDrag = (event) => {
    if (showAll || event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false };
  };

  const moveDrag = (event) => {
    if (!drag.current) return;
    const distance = event.clientX - drag.current.x;
    if (!drag.current.moved) {
      if (Math.abs(distance) < 6) return;
      drag.current.moved = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      event.currentTarget.classList.add("dragging");
    }
    event.currentTarget.scrollLeft = drag.current.left - distance;
  };

  const endDrag = (event) => {
    if (drag.current?.moved) {
      // The click that follows a drag must not select a project.
      justDragged.current = true;
      window.setTimeout(() => {
        justDragged.current = false;
      }, 0);
    }
    drag.current = null;
    event.currentTarget.classList.remove("dragging");
  };

  const selectIndex = (index) => {
    videoRef.current?.pause();
    resumeAfterSeek.current = false;
    setHasStarted(false);
    setIsPlaying(false);
    setIsSeeking(false);
    setIsTouchingVideoControls(false);
    setCurrentIndex((index + projects.length) % projects.length);
  };

  // A finger swipes between projects; the mouse is handled below.
  const swipeRef = useSwipeSlide((direction) => selectIndex(currentIndex + direction));

  const playSelected = () => {
    if (justSwiped.current) {
      justSwiped.current = false;
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    setHasStarted(true);
    const request = video.play();
    if (request && typeof request.catch === "function") request.catch(() => {});
  };

  const handleTabKeyDown = (event, index) => {
    const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!offset) return;
    event.preventDefault();
    const next = (index + offset + projects.length) % projects.length;
    selectIndex(next);
    tabRefs.current[next]?.focus();
  };

  const handlePointerDown = (event) => {
    // Do not treat native video-control interaction as a project swipe.
    if (hasStarted && event.target.closest("video")) {
      pointerStart.current = null;
      // Hide the custom resume button while interacting with native video controls on any device.
      setIsTouchingVideoControls(true);
      resumeAfterSeek.current = !!videoRef.current && !videoRef.current.paused;
      return;
    }
    pointerStart.current = { x: event.clientX, y: event.clientY };
    justSwiped.current = false;
  };

  const handlePointerUp = (event) => {
    setIsTouchingVideoControls(false);
    if (!pointerStart.current || event.pointerType !== "mouse") return;
    const deltaX = event.clientX - pointerStart.current.x;
    const deltaY = event.clientY - pointerStart.current.y;
    pointerStart.current = null;
    if (Math.abs(deltaX) >= 65 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
      justSwiped.current = true;
      selectIndex(currentIndex + (deltaX < 0 ? 1 : -1));
    }
  };

  const handleSeeked = (event) => {
    // Keep controls available until playback resumes after scrubbing.
    const shouldResume = resumeAfterSeek.current;
    resumeAfterSeek.current = false;
    const video = event.currentTarget;
    if (shouldResume && video.paused && !video.ended) {
      const request = video.play();
      if (request && typeof request.then === "function") {
        request.then(() => setIsSeeking(false)).catch(() => setIsSeeking(false));
        return;
      }
    }
    setIsSeeking(false);
  };

  return (
    <div className="featured-project-browser">
      <div className={`featured-picker-row ${showAll ? "expanded" : ""}`}>
        <button
          type="button"
          className="featured-picker-arrow"
          onClick={() => scrollRow(-1)}
          disabled={rowEnds.start}
          aria-label="Scroll projects left"
        >
          ‹
        </button>
        <div
          ref={pickerRef}
          id="featured-project-picker"
          className={`featured-project-picker ${showAll ? "expanded" : ""}`}
          role="tablist"
          aria-label="Choose a featured project"
          onScroll={updateRowEnds}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={endDrag}
          onClickCapture={(event) => {
            if (justDragged.current) event.stopPropagation();
          }}
        >
          {projects.map((project, index) => (
            <button
              type="button"
              key={project.id}
              role="tab"
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              id={`project-tab-${project.id}`}
              aria-controls="featured-project-panel"
              aria-selected={currentIndex === index}
              tabIndex={currentIndex === index ? 0 : -1}
              className={`featured-project-tab ${currentIndex === index ? "selected" : ""}`}
              onClick={() => selectIndex(index)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              <img
                src={getPreviewImage(project)}
                alt=""
                loading="lazy"
                draggable="false"
                style={{ objectPosition: project.thumbnailPosition }}
              />
              <span>{project.title}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="featured-picker-arrow"
          onClick={() => scrollRow(1)}
          disabled={rowEnds.end}
          aria-label="Scroll projects right"
        >
          ›
        </button>
      </div>

      <button
        type="button"
        className="portfolio-action featured-picker-toggle"
        aria-expanded={showAll}
        aria-controls="featured-project-picker"
        onClick={toggleShowAll}
      >
        {showAll ? "Show one row −" : `Show all ${projects.length} projects +`}
      </button>

      <div
        id="featured-project-panel"
        role="tabpanel"
        aria-labelledby={`project-tab-${current.id}`}
        className="featured-project-detail"
      >
        <div className="featured-project-media">
          <div
            ref={swipeRef}
            data-swipe
            className="featured-video-frame"
            onPointerDownCapture={handlePointerDown}
            onPointerUpCapture={handlePointerUp}
            onPointerCancel={() => {
              pointerStart.current = null;
              setIsTouchingVideoControls(false);
            }}
          >
            <video
              key={current.id}
              ref={videoRef}
              src={`${process.env.PUBLIC_URL}/${current.video}`}
              poster={getPreviewImage(current)}
              preload="none"
              playsInline
              controls={hasStarted}
              onPlay={() => {
                setHasStarted(true);
                setIsPlaying(true);
              }}
              onPause={() => setIsPlaying(false)}
              onSeeking={(event) => {
                setIsSeeking(true);
                if (!event.currentTarget.paused) resumeAfterSeek.current = true;
              }}
              onSeeked={handleSeeked}
              onEnded={() => {
                resumeAfterSeek.current = false;
                setIsPlaying(false);
              }}
              onLoadedMetadata={(event) => {
                event.currentTarget.volume = 0.25;
              }}
              aria-label={`${current.title} gameplay video`}
            />
            {!hasStarted && (
              <button
                type="button"
                className="featured-play-button"
                onClick={playSelected}
                aria-label={`Play ${current.title} gameplay video`}
              >
                <PlayIcon />
              </button>
            )}
            {hasStarted && !isPlaying && !isSeeking && !isTouchingVideoControls && (
              <button
                type="button"
                className="featured-resume-button"
                onClick={playSelected}
                aria-label={`Resume ${current.title} gameplay video`}
                title="Resume playback"
              >
                <PlayIcon />
              </button>
            )}
          </div>
          <div className="featured-video-controls">
            <button type="button" onClick={() => selectIndex(currentIndex - 1)} aria-label="Previous featured project">
              ← Previous
            </button>
            <span aria-live="polite">
              {currentIndex + 1} / {projects.length}
            </span>
            <button type="button" onClick={() => selectIndex(currentIndex + 1)} aria-label="Next featured project">
              Next →
            </button>
          </div>
          <section className="featured-project-metadata" aria-label="Project technologies and genres">
            <h4 className="featured-detail-label">Technology &amp; genre</h4>
            <div className="featured-project-tags">
              {current.stack.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </section>
          <div className="featured-project-links">
            <a
              className="portfolio-action portfolio-action-primary"
              href={current.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              View game ↗
            </a>
          </div>
        </div>

        <article className="featured-project-copy" aria-live="polite">
          <header className="featured-project-intro">
            <span className="portfolio-kicker">{current.label}</span>
            <h3>{current.title}</h3>
            {current.jamResult && <p className="featured-project-result">{current.jamResult}</p>}
          </header>
          <section className="featured-project-overview" aria-label="Project overview">
            <h4 className="featured-detail-label">Overview</h4>
            <p className="featured-project-summary">{current.summary}</p>
          </section>
          <div className="featured-project-facts">
            {/* Solo projects say so in their label, so they have no role panel. */}
            {current.role && (
              <div className="featured-project-role">
                <span className="featured-fact-label">My role</span>
                <p>{current.role}</p>
              </div>
            )}
            <div className="featured-project-contribution">
              <span className="featured-fact-label">My contribution</span>
              <p>{current.contribution}</p>
            </div>
          </div>
        </article>
      </div>
      <p className="portfolio-muted featured-profile-link">
        More projects:{" "}
        <a href="https://minmakesgames.itch.io/" target="_blank" rel="noopener noreferrer">
          itch.io
        </a>{" "}
        ·{" "}
        <a href="https://github.com/mingwzhang" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </p>
    </div>
  );
}

export default VideoCarousel;
