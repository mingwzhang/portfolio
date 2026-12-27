import React, { useRef, useState } from "react";
import { projects } from "./projectsData";

const PlayIcon = () => (
  <span aria-hidden="true">
    <svg width="26" height="26" viewBox="0 0 24 24" focusable="false" style={{ display: "block" }}>
      <path d="M8 4.5L19 12L8 19.5Z" fill="currentColor" />
    </svg>
  </span>
);

function VideoCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  // Once playback starts, keep native controls available during pauses and seeking.
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [isTouchingVideoControls, setIsTouchingVideoControls] = useState(false);
  const videoRef = useRef(null);
  const tabRefs = useRef([]);
  const pointerStart = useRef(null);
  const justSwiped = useRef(false);
  const resumeAfterSeek = useRef(false);
  const current = projects[currentIndex];
  const getPreviewImage = (project) => `${process.env.PUBLIC_URL}/${project.image}`;

  const selectIndex = (index) => {
    videoRef.current?.pause();
    resumeAfterSeek.current = false;
    setHasStarted(false);
    setIsPlaying(false);
    setIsSeeking(false);
    setIsTouchingVideoControls(false);
    setCurrentIndex((index + projects.length) % projects.length);
  };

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
    if (!pointerStart.current) return;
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
      <div className="featured-project-picker" role="tablist" aria-label="Choose a featured project">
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
            {project.image ? (
              <img
                src={getPreviewImage(project)}
                alt=""
                loading="lazy"
                style={{ objectPosition: project.thumbnailPosition }}
              />
            ) : (
              <div className="featured-project-no-preview" aria-hidden="true">
                No preview yet
              </div>
            )}
            <span>{project.title}</span>
          </button>
        ))}
      </div>

      <div
        id="featured-project-panel"
        role="tabpanel"
        aria-labelledby={`project-tab-${current.id}`}
        className="featured-project-detail"
      >
        <div className="featured-project-media">
          <div
            className="featured-video-frame"
            onPointerDownCapture={handlePointerDown}
            onPointerUpCapture={handlePointerUp}
            onPointerCancel={() => {
              pointerStart.current = null;
              setIsTouchingVideoControls(false);
            }}
          >
            {!current.video ? (
              // Without a gameplay video, show the cover art, or a note when there is none.
              current.image ? (
                <img
                  className="featured-project-static-preview"
                  src={getPreviewImage(current)}
                  alt={`${current.title} game artwork`}
                />
              ) : (
                <div className="featured-project-no-preview">Preview coming soon</div>
              )
            ) : (
              <>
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
              </>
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
            {current.url && (
              <a
                className="portfolio-action portfolio-action-primary"
                href={current.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                View game ↗
              </a>
            )}
          </div>
        </div>

        <article className="featured-project-copy" aria-live="polite">
          <header className="featured-project-intro">
            <span className="portfolio-kicker">{current.label}</span>
            <h3>{current.title}</h3>
          </header>
          <section className="featured-project-overview" aria-label="Project overview">
            <h4 className="featured-detail-label">Overview</h4>
            <p className="featured-project-summary">{current.summary}</p>
          </section>
          <div className="featured-project-facts">
            <div className="featured-project-role">
              <span className="featured-fact-label">My role</span>
              <p>{current.role}</p>
            </div>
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
