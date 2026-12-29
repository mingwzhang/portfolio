import React, { useEffect, useRef, useState } from "react";
import Typewriter from "typewriter-effect";

const paragraphs = [
  "Hi, I’m Mingwei, a software and game developer who enjoys turning ideas into working features.",
  "I studied information systems and applied mathematics as an undergraduate and went on to earn a master’s degree in computer science.",
  "In software, I build web and cloud applications, from the pages people use to the programs and servers behind them. My experience includes both contract work and team projects.",
  "I also make games, where I develop gameplay systems such as character controls, enemy behavior, and combat mechanics. I’ve released my own games and worked on small teams under game jam deadlines.",
  "Whether it’s an app or a game, the best part for me is knowing that someone on the other end gets to use what I built.",
];
// The typed and the skipped version show the same text.
const aboutText = paragraphs.join("<br/><br/>");

function AboutMe() {
  const [skipTyping, setSkipTyping] = useState(
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false,
  );
  const typingFinished = useRef(false);

  useEffect(() => {
    const revealOnClick = () => {
      if (!typingFinished.current) setSkipTyping(true);
    };
    document.addEventListener("click", revealOnClick);
    return () => document.removeEventListener("click", revealOnClick);
  }, []);

  return (
    <section id="about" className="container" aria-labelledby="portfolio-about-heading">
      <h2 id="portfolio-about-heading" className="mt-1 text-center pixel-text pixel-bold-title">
        About Me
      </h2>
      <div className="pixel-text portfolio-about-content">
        {skipTyping ? (
          paragraphs.map((text) => (
            <span key={text} className="d-block mb-3">
              {text}
            </span>
          ))
        ) : (
          <Typewriter
            options={{ autoStart: true, loop: false, delay: 3 }}
            onInit={(typewriter) => {
              typewriter
                .typeString(aboutText)
                .callFunction(() => {
                  typingFinished.current = true;
                })
                .start();
            }}
          />
        )}
      </div>
    </section>
  );
}

export default AboutMe;
