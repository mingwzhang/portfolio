// The introduction inside the Developer ID card.
import React, { useEffect, useState } from "react";
import SlideReveal from "../../shared/SlideReveal";
import { recall, remember } from "../../shared/sessionMemory";
import { featuredTechnologies } from "./featuredTechnologies";

const TECH_KEY = "developerID.technologies";

export default function Intro({ onResumeClick, onNavigate }) {
  const goTo = (id) => (event) => {
    event.preventDefault();
    onNavigate(id);
  };
  // Open at first; the visitor's choice is kept for the session.
  const [showAllTech, setShowAllTech] = useState(() => recall(TECH_KEY) !== "closed");
  useEffect(() => remember(TECH_KEY, showAllTech ? "open" : "closed"), [showAllTech]);

  return (
    <div className="portfolio-intro">
      <div className="portfolio-intro-profile">
        <div className="portfolio-intro-portrait">
          <img
            src={`${process.env.PUBLIC_URL}/img/profile-picture.png`}
            alt="Pixel-art portrait of Mingwei Zhang"
            className="portfolio-avatar"
            width="389"
            height="389"
          />
        </div>
        <div className="portfolio-intro-copy">
          <p className="portfolio-eyebrow pixel-text">WELCOME TO MY PORTFOLIO</p>
          <h1 id="developer-id-name" className="pixel-text pixel-heading">
            Mingwei Zhang
          </h1>
          <p className="pixel-text pixel-subheading software-title">Software &amp; Game Developer</p>
          <p className="portfolio-intro-subtitle">
            Gameplay programming, interactive systems, and software development.
          </p>
          {/* Two rows at every width: the buttons, then the links. */}
          <div className="portfolio-intro-actions">
            <div className="portfolio-intro-buttons">
              <a className="portfolio-action portfolio-action-primary" href="#about" onClick={goTo("about")}>
                Enter portfolio
              </a>
              <a className="portfolio-action" href="#projects" onClick={goTo("projects")}>
                Explore projects
              </a>
              <a className="portfolio-action" href="#artwork" onClick={goTo("artwork")}>
                View artwork
              </a>
            </div>
            <div className="portfolio-intro-links">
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
      </div>

      <div className="portfolio-tech-panel">
        {/* Keep the full technology list and its skills link together inside the slide. */}
        <SlideReveal id="portfolio-tech-details" open={showAllTech} className="portfolio-tech-slide">
          <div className="portfolio-tech-details portfolio-tech-list">
            <div className="portfolio-tech-strip" aria-label="Highlighted technologies">
              {featuredTechnologies.map((name) => (
                <span key={name}>{name}</span>
              ))}
              <a className="portfolio-all-skills-link" href="#skills-section" onClick={goTo("skills-section")}>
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
    </div>
  );
}
