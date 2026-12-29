import React, { useRef, useState } from "react";
import useHideFloatingButtons from "../../shared/useHideFloatingButtons";
import { ikShowcase as project } from "./ikShowcaseData";

const file = (path) => `${process.env.PUBLIC_URL}/${path}`;

// Laid out like a featured project: the video on the left, the details on the right.
export default function IkShowcase() {
  const showcase = useRef(null);
  const videoRef = useRef(null);
  const [mode, setMode] = useState(project.videos[0]);
  const [hasStarted, setHasStarted] = useState(false);
  useHideFloatingButtons(showcase);

  const choose = (next) => {
    if (next === mode) return;
    setMode(next);
    setHasStarted(false);
  };

  const play = () => {
    setHasStarted(true);
    const request = videoRef.current?.play();
    if (request && typeof request.catch === "function") request.catch(() => {});
  };

  return (
    <div id="ik-showcase" ref={showcase} className="ik-showcase">
      <div className="featured-project-detail">
        <div className="featured-project-media">
          <div className="featured-video-frame ik-video-frame">
            <video
              key={mode.id}
              ref={videoRef}
              src={file(mode.video)}
              poster={file(mode.image)}
              preload="none"
              playsInline
              muted
              controls={hasStarted}
              onPlay={() => setHasStarted(true)}
              aria-label={`${project.title} video, ${mode.name}`}
            />
            {!hasStarted && (
              <button type="button" className="featured-play-button" onClick={play} aria-label={`Play video, ${mode.name}`}>
                <span aria-hidden="true">▶</span>
              </button>
            )}
          </div>
          <div className="featured-video-controls ik-modes" role="group" aria-label="Compare with and without IK">
            {project.videos.map((option) => (
              <button type="button" key={option.id} aria-pressed={option === mode} onClick={() => choose(option)}>
                {option.name}
              </button>
            ))}
          </div>
          <p className="ik-credits">Asset credits: {project.credits}</p>
          <section className="featured-project-metadata" aria-label="Project technologies">
            <h4 className="featured-detail-label">Technology</h4>
            <div className="featured-project-tags">
              {project.stack.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </section>
          <div className="featured-project-links">
            <a className="portfolio-action portfolio-action-primary" href={project.demoUrl} target="_blank" rel="noopener noreferrer">
              Try demo ↗
            </a>
            <a className="portfolio-action" href={project.sourceUrl} target="_blank" rel="noopener noreferrer">
              View source code ↗
            </a>
          </div>
        </div>

        <article className="featured-project-copy">
          <header className="featured-project-intro">
            <span className="portfolio-kicker">{project.label}</span>
            <h3>{project.title}</h3>
          </header>
          <section className="featured-project-overview" aria-label="Project overview">
            <h4 className="featured-detail-label">Overview</h4>
            <p className="featured-project-summary">{project.summary}</p>
          </section>
          <div className="featured-project-facts">
            <div className="featured-project-role">
              <span className="featured-fact-label">My role</span>
              <p>{project.role}</p>
            </div>
            <div className="featured-project-contribution">
              <span className="featured-fact-label">My contribution</span>
              <p>{project.contribution}</p>
            </div>
            <div className="ik-highlights">
              <span className="featured-fact-label">Technical highlights</span>
              <ul>
                {project.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
