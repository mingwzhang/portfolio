// Technical Demos section: the IK showcase, the target mini-game and 2D/3D asset galleries.
import React, { useState } from "react";
import DemoGroup from "./DemoGroup";
import DemoTabs from "./DemoTabs";
import IkShowcase from "./IkShowcase";
import MiniGameBox from "./MiniGameBox";
import AssetGallery2D from "./gallery/AssetGallery2D";
import AssetGallery3D from "./gallery/AssetGallery3D";
import SlideReveal from "../../shared/SlideReveal";
import SectionHeading from "../../shared/SectionHeading";

const tabs = [
  { kind: "tech", title: "Technical Demo" },
  { kind: "game", title: "Mini-Game" },
  { kind: "art", title: "My Artwork" },
];

export default function InteractiveDemo() {
  const [tab, setTab] = useState("tech");
  // Starts closed on phones, to keep the page shorter.
  const [showAssets, setShowAssets] = useState(() => !window.matchMedia?.("(max-width: 768px)").matches);

  return (
    <section id="more-work" className="portfolio-section portfolio-more-work" aria-labelledby="more-work-heading">
      <SectionHeading
        kicker="04 / EXPLORE MORE"
        id="more-work-heading"
        title={"Technical Demos & Assets"}
        intro="My graduate project, a mini-game you can play, and my 2D and 3D artwork."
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
      <DemoGroup kind="art" selected={tab === "art"}>
        <button
          type="button"
          className="portfolio-action portfolio-asset-toggle"
          aria-controls="portfolio-asset-galleries"
          aria-expanded={showAssets}
          onClick={() => setShowAssets((previous) => !previous)}
        >
          {showAssets ? "Hide gallery −" : "Show gallery +"}
        </button>
        <SlideReveal id="portfolio-asset-galleries" open={showAssets} className="portfolio-assets-slide">
          <div className="portfolio-assets-grid">
            <div className="portfolio-asset-panel">
              <AssetGallery2D />
            </div>
            <div className="portfolio-asset-panel">
              <AssetGallery3D />
            </div>
          </div>
        </SlideReveal>
      </DemoGroup>
    </section>
  );
}
