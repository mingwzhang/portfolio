import React, { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { usePanelActive, usePanelFront } from "../../shared/PanelActiveContext";

// "kind" sets where each paragraph sits (see about.css).
const paragraphs = [
  {
    kind: "lead",
    text: "Hi, I’m Mingwei, a software and game developer who enjoys turning ideas into working features. I studied information systems and applied mathematics as an undergraduate and went on to earn a master’s degree in computer science.",
  },
  {
    kind: "software",
    text: "In software, I build web and cloud applications, from the pages people use to the programs and servers behind them. My experience includes both contract work and team projects.",
  },
  {
    kind: "games",
    text: "I also make games, where I develop gameplay systems such as character controls, enemy behavior, and combat mechanics. I’ve released my own games and worked on small teams under game jam deadlines.",
  },
  {
    kind: "closing",
    text: "Whether it’s an app or a game, the best part for me is knowing that someone on the other end gets to use what I built.",
  },
];
const totalLength = paragraphs.reduce((total, { text }) => total + text.length, 0);

function AboutMe() {
  // How many characters are showing. There is one block of text: typing only
  // reveals it, so the typed and skipped views always look the same.
  const [typed, setTyped] = useState(() =>
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? totalLength : 0,
  );
  const finished = typed >= totalLength;
  // Typing runs while this section is in front, behind the Developer ID card too,
  // and waits while it is off to the side.
  const front = usePanelFront();
  // False while the card is up: a click there is meant for the card.
  const active = usePanelActive();

  useEffect(() => {
    if (finished || !front) return undefined;
    const timer = setInterval(() => setTyped((count) => count + 1), 16);
    return () => clearInterval(timer);
  }, [finished, front]);

  useEffect(() => {
    if (finished || !active) return undefined;
    // A click anywhere shows the rest at once. It runs before the clicked link
    // or button, and updates the page immediately, so a menu link measures the
    // page at its final height and lands in the right place.
    const showAll = () => flushSync(() => setTyped(totalLength));
    document.addEventListener("click", showAll, true);
    return () => document.removeEventListener("click", showAll, true);
  }, [finished, active]);

  let start = 0;

  return (
    <section id="about" className="container" aria-labelledby="portfolio-about-heading">
      <span className="portfolio-kicker">00 / INTRODUCTION</span>
      <h2 id="portfolio-about-heading" className="mt-1 text-center pixel-text pixel-bold-title">
        About Me
      </h2>
      <div className="pixel-text portfolio-about-content">
        {paragraphs.map(({ kind, text }) => {
          const shown = typed - start;
          start += text.length;
          if (shown < 0) return null;
          return (
            <p key={kind} className={`about-${kind}`}>
              {text.slice(0, shown)}
              {shown < text.length && (
                <span className="about-cursor" aria-hidden="true">
                  |
                </span>
              )}
            </p>
          );
        })}
      </div>
      {!finished && (
        // The finished text, unseen and taking no room, so the panel can be sized for it from the start.
        <div data-fit-full aria-hidden="true" style={{ height: 0, overflow: "hidden", visibility: "hidden" }}>
          <div className="pixel-text portfolio-about-content">
            {paragraphs.map(({ kind, text }) => (
              <p key={kind} className={`about-${kind}`}>
                {text}
              </p>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default AboutMe;
