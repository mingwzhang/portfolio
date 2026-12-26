import React from "react";
import AssetGalleryViewer from "./AssetGalleryViewer";
import { categories2D } from "../../data/gallery";

export default function AssetGallery2D() {
  return <AssetGalleryViewer title="2D Assets" type="2d" categories={categories2D} />;
}
