// Artwork & Animation section: preview cards for the 2D and 3D galleries.
import React from "react";
import AssetGalleryViewer from "./gallery/AssetGalleryViewer";
import { categories2D, categories3D } from "./gallery/galleryData";
import SectionHeading from "../../shared/SectionHeading";

export default function ArtworkSection() {
  return (
    <section id="artwork" className="portfolio-section portfolio-artwork" aria-labelledby="artwork-heading">
      <SectionHeading
        kicker="05 / ART & ANIMATION"
        id="artwork-heading"
        title={"Artwork & Animation"}
        intro="My 2D and 3D artwork. Open a set to see each piece."
      />
      <div className="artwork-columns">
        <AssetGalleryViewer title="2D Artwork" type="2d" categories={categories2D} />
        <AssetGalleryViewer title="3D Artwork" type="3d" categories={categories3D} />
      </div>
    </section>
  );
}
