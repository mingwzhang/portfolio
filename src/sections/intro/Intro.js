import React, { useState } from "react";
import SlideReveal from "../../shared/SlideReveal";
import { featuredTechnologies } from "./featuredTechnologies";

const scrollToSection = (id) => (event) => {
  event.preventDefault();
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start",
  });
  window.history.replaceState(null, "", `#${id}`);
};

export default function Intro({ onResumeClick }) {
  // Starts closed on phones, to keep the page shorter.
  const [showAllTech, setShowAllTech] = useState(() => !window.matchMedia?.("(max-width: 768px)").matches);

  return (
    <header className="portfolio-intro portfolio-intro-banner">
      <div className="portfolio-intro-profile">
        <div className="portfolio-intro-portrait">
          <img
            src={`${process.env.PUBLIC_URL}/img/profile-picture.png`}
            alt="Pixel-art portrait of Mingwei Zhang"
            className="rounded-circle profile-pic portfolio-avatar"
            width="260"
            height="260"
          />
        </div>
        <div className="portfolio-intro-copy">
          <p className="portfolio-eyebrow pixel-text">WELCOME TO MY PORTFOLIO</p>
          <h1 className="pixel-text pixel-heading">Mingwei Zhang</h1>
          <p className="pixel-text pixel-subheading software-title">Software &amp; Game Developer</p>
          <p className="portfolio-intro-subtitle">
            Gameplay programming, interactive systems, and software development.
          </p>
          <div className="portfolio-intro-actions">
            <a
              className="portfolio-action portfolio-action-primary"
              href="#projects"
              onClick={scrollToSection("projects")}
            >
              Explore projects
            </a>
            <button
              type="button"
              className="portfolio-intro-secondary-link portfolio-intro-resume-button"
              onClick={onResumeClick}
              aria-haspopup="dialog"
            >
              View Resume
            </button>
            <a
              className="portfolio-intro-secondary-link"
              href="https://github.com/mingwzhang"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>

      <div className="portfolio-tech-summary portfolio-tech-panel">
        {/* Keep the full technology list and its skills link together inside the slide. */}
        <SlideReveal id="portfolio-tech-details" open={showAllTech} className="portfolio-tech-slide">
          <div className="portfolio-tech-details portfolio-tech-list">
            <div className="portfolio-tech-strip" aria-label="Highlighted technologies">
              {featuredTechnologies.map((name) => (
                <span key={name}>{name}</span>
              ))}
              <a
                className="portfolio-all-skills-link"
                href="#skills-section"
                onClick={scrollToSection("skills-section")}
              >
                See all skills &amp; tools
              </a>
            </div>
          </div>
        </SlideReveal>
        {/* The toggle remains below the animated list in both states. */}
        <button
          type="button"
          className="portfolio-tech-toggle"
          onClick={() => setShowAllTech((previous) => !previous)}
          aria-expanded={showAllTech}
          aria-controls="portfolio-tech-details"
        >
          <span>TECHNOLOGIES I WORK WITH</span>
          <span className="portfolio-tech-toggle-action">{showAllTech ? "Hide tools −" : "Explore tools +"}</span>
        </button>
      </div>
    </header>
  );
}
