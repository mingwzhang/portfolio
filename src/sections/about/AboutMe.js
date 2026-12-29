import React, { useEffect, useRef, useState } from "react";
import Typewriter from "typewriter-effect";

const paragraphs = [
  "Hi, I’m Mingwei, a software and game developer. I turn ideas into working features, and I enjoy both kinds of work for the same reason: someone on the other end gets to use what I built.",
  "In games, I program gameplay, including character controls, enemy behavior and scoring. I’ve released my own games and worked on small teams under game jam deadlines.",
  "In software, I build web and cloud applications, from the pages people use to the programs and servers behind them. I’ve built applications on contract and worked on team projects.",
  "I have a master’s degree in computer science and a bachelor’s in information systems and applied mathematics.",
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
