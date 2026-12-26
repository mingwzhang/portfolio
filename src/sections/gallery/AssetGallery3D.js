import React from "react";
import AssetGalleryViewer from "./AssetGalleryViewer";
import { categories3D } from "../../data/gallery";

export default function AssetGallery3D() {
  return <AssetGalleryViewer title="3D Assets" type="3d" categories={categories3D} />;
}
