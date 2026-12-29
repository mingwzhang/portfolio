import React, { useEffect, useState } from "react";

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

  useEffect(() => {
    if (finished) return undefined;
    const timer = setInterval(() => setTyped((count) => count + 1), 16);
    // A click anywhere shows the rest at once.
    const showAll = () => setTyped(totalLength);
    document.addEventListener("click", showAll);
    return () => {
      clearInterval(timer);
      document.removeEventListener("click", showAll);
    };
  }, [finished]);

  let start = 0;

  return (
    <section id="about" className="container" aria-labelledby="portfolio-about-heading">
      <h2 id="portfolio-about-heading" className="mt-1 text-center pixel-text pixel-bold-title">
        About Me
      </h2>
      <div className="pixel-text portfolio-about-content">
        {paragraphs.map(({ kind, text }) => {
          const shown = Math.max(0, Math.min(typed - start, text.length));
          const typingHere = !finished && typed >= start && typed < start + text.length;
          start += text.length;
          // The rest of the text is there but invisible, so the section has its
          // full height from the start and nothing below it moves while typing.
          return (
            <p key={kind} className={`about-${kind}`}>
              {text.slice(0, shown)}
              {typingHere && (
                <span className="about-cursor" aria-hidden="true">
                  |
                </span>
              )}
              <span className="about-untyped">{text.slice(shown)}</span>
            </p>
          );
        })}
      </div>
    </section>
  );
}

export default AboutMe;
