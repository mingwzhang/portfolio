// Technical Demos section: the IK showcase and the target mini-game.
import React, { useState } from "react";
import DemoGroup from "./DemoGroup";
import DemoTabs from "./DemoTabs";
import IkShowcase from "./IkShowcase";
import MiniGameBox from "./MiniGameBox";
import SectionHeading from "../../shared/SectionHeading";

const tabs = [
  { kind: "tech", title: "Technical Demo" },
  { kind: "game", title: "Mini-Game" },
];

export default function InteractiveDemo() {
  const [tab, setTab] = useState("tech");

  return (
    <section id="more-work" className="portfolio-section portfolio-more-work" aria-labelledby="more-work-heading">
      <SectionHeading
        kicker="04 / EXPLORE MORE"
        id="more-work-heading"
        title="Technical Demos"
        intro="My graduate project and a mini-game you can play."
      />
      <DemoTabs tabs={tabs} selected={tab} onSelect={setTab} />
      <DemoGroup kind="tech" selected={tab === "tech"}>
        <IkShowcase />
      </DemoGroup>
      <DemoGroup kind="game" selected={tab === "game"} note="Just for fun. Play it right here on the site.">
        <div className="portfolio-demo-panel">
          <div className="portfolio-demo-description">
            <h3 className="pixel-text">Hit the Target!</h3>
            <p>Click or tap the moving target to increase your score.</p>
          </div>
          <div className="portfolio-demo-game">
            <MiniGameBox />
          </div>
        </div>
      </DemoGroup>
    </section>
  );
}
