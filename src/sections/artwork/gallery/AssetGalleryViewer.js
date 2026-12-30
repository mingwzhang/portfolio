import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { categoryNotes, groupNotes, previews } from "./galleryData";
import { usePanelActive } from "../../../shared/PanelActiveContext";
import ArtworkCard from "./ArtworkCard";

/**
 * Shared 2D/3D gallery: preview cards that open a viewer, with keyboard navigation and preloading.
 * Categories map names to arrays of { src, description, name?, group?, pixels?, view? } entries.
 */
export default function AssetGalleryViewer({ title, type, categories }) {
  const [activeCategory, setActiveCategory] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  // Keep the displayed image until the next one is ready. Request IDs discard stale loads.
  const imageRequestRef = useRef(0);
  const requestedIndexRef = useRef(0);
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);
  const dialogTitleId = `asset-viewer-${type}-title`;
  const images = useMemo(() => (activeCategory ? categories[activeCategory] || [] : []), [activeCategory, categories]);
  const selected = images[activeIndex];
  const named = images.some((entry) => entry.name);
  const groups = [...new Set(images.map((entry) => entry.group).filter(Boolean))];

  const openCategory = (category, event) => {
    imageRequestRef.current += 1;
    requestedIndexRef.current = 0;
    triggerRef.current = event.currentTarget;
    setActiveIndex(0);
    setActiveCategory(category);
  };

  const closeCategory = useCallback(() => {
    imageRequestRef.current += 1;
    requestedIndexRef.current = 0;
    setActiveCategory(null);
    setActiveIndex(0);
  }, []);

  // Close the viewer if the visitor leaves the section, for example with the back button.
  const active = usePanelActive();
  useEffect(() => {
    if (!active) closeCategory();
  }, [active, closeCategory]);

  // Decode the requested image before switching to avoid a blank frame.
  const showImage = useCallback(
    (index) => {
      if (!images.length) return;
      const nextIndex = (index + images.length) % images.length;
      requestedIndexRef.current = nextIndex;
      const requestId = ++imageRequestRef.current;
      const preload = new Image();
      const commit = () => {
        if (requestId === imageRequestRef.current) setActiveIndex(nextIndex);
        preload.onload = null;
        preload.onerror = null;
      };
      preload.onload = () => {
        if (typeof preload.decode === "function") {
          preload.decode().then(commit, commit);
        } else {
          commit();
        }
      };
      // Advance even if an image fails to load, rather than freezing navigation.
      preload.onerror = commit;
      preload.src = images[nextIndex].src;
    },
    [images],
  );

  const step = useCallback(
    (direction) => {
      showImage(requestedIndexRef.current + direction);
    },
    [showImage],
  );

  useEffect(() => {
    if (!activeCategory) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeCategory();
        return;
      }
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
        return;
      }
      if (event.key !== "Tab") return;

      const buttons = [...dialogRef.current.querySelectorAll("button:not([disabled])")].filter(
        (button) => getComputedStyle(button).visibility !== "hidden",
      );
      if (!buttons.length) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      triggerRef.current?.focus();
    };
  }, [activeCategory, closeCategory, step]);

  return (
    <div className={`asset-browser asset-browser-${type}`}>
      <h3 className="pixel-text artwork-group-title">{title}</h3>
      <ul className="artwork-cards">
        {Object.entries(categories).map(([category, entries]) => (
          <li key={category}>
            <ArtworkCard
              name={category}
              count={entries.length}
              // A set without a preview card shows its first picture.
              preview={previews[category] || { still: entries[0].thumb }}
              onOpen={(event) => openCategory(category, event)}
            />
          </li>
        ))}
      </ul>

      {activeCategory &&
        selected &&
        createPortal(
          <div
            className={`${type === "2d" ? "modal-bg" : "modal-bg-3d"} portfolio-asset-backdrop`}
            style={{ zIndex: 200001 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeCategory();
            }}
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={dialogTitleId}
              aria-describedby={`asset-viewer-${type}-hint`}
              className={`${type === "2d" ? "modal-2d" : "modal-3d"} portfolio-asset-dialog${named ? " portfolio-asset-dialog-named" : ""}`}
            >
              <header className="portfolio-asset-header">
                <div>
                  <span className="portfolio-asset-overline">
                    {title} / {activeIndex + 1} of {images.length}
                  </span>
                  <h4 className="pixel-text portfolio-asset-heading" id={dialogTitleId}>
                    {activeCategory}
                  </h4>
                </div>
                <button
                  type="button"
                  ref={closeRef}
                  className={type === "2d" ? "modal-exit-btn" : "modal-exit-btn-3d"}
                  aria-label="Close asset gallery"
                  onClick={closeCategory}
                >
                  ✕
                </button>
              </header>

              <div className="portfolio-asset-body">
                <div className="portfolio-asset-main">
                  {groups.length > 0 && (
                    <div className="portfolio-asset-groups" role="group" aria-label="Choose a set">
                      {groups.map((group) => (
                        <button
                          key={group}
                          type="button"
                          className={group === selected.group ? "selected" : ""}
                          aria-pressed={group === selected.group}
                          onClick={() => showImage(images.findIndex((entry) => entry.group === group))}
                        >
                          {group}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="portfolio-asset-feature">
                    <div className="portfolio-asset-frame">
                      {selected.view ? (
                        <div
                          className="portfolio-asset-view"
                          style={{
                            "--canvas": selected.pixels,
                            "--x": selected.view[0],
                            "--y": selected.view[1],
                            "--w": selected.view[2],
                            "--h": selected.view[3],
                          }}
                        >
                          <img src={selected.src} alt={selected.description} className="portfolio-asset-illustration pixel-art" />
                        </div>
                      ) : (
                        <img
                          src={selected.src}
                          alt={selected.description}
                          className={`portfolio-asset-illustration${type === "2d" ? " pixel-art" : ""}${selected.pixels ? " portfolio-asset-exact" : ""}`}
                          style={selected.pixels ? { "--art": `${selected.pixels}px` } : undefined}
                        />
                      )}
                    </div>
                  </div>
                  <p className="portfolio-asset-caption">{selected.description}</p>

                  <div className="portfolio-asset-controls" aria-label="Gallery navigation">
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      disabled={images.length <= 1}
                      aria-label="Previous image"
                    >
                      ← Previous
                    </button>
                    <div className="portfolio-asset-pagination" aria-label="Select an image">
                      {/* One row of buttons per group, stacked so the height never changes. */}
                      {(groups.length ? groups : [undefined]).map((group) => (
                        <div key={group || "all"} className={group === selected.group ? "" : "inactive"}>
                          {images.map(
                            (entry, index) =>
                              entry.group === group && (
                                <button
                                  key={`${entry.src}-${index}`}
                                  type="button"
                                  className={index === activeIndex ? "selected" : ""}
                                  aria-current={index === activeIndex ? "true" : undefined}
                                  aria-label={`Show ${entry.name || `example ${index + 1}`}: ${entry.description}`}
                                  onClick={() => showImage(index)}
                                >
                                  <img
                                    src={entry.thumb}
                                    alt=""
                                    width="64"
                                    height="48"
                                    onError={({ currentTarget }) => {
                                      if (currentTarget.getAttribute("src") !== entry.src) currentTarget.src = entry.src;
                                    }}
                                  />
                                  {entry.name && <span>{entry.name}</span>}
                                </button>
                              ),
                          )}
                        </div>
                      ))}
                    </div>
                    <button type="button" onClick={() => step(1)} disabled={images.length <= 1} aria-label="Next image">
                      Next →
                    </button>
                  </div>
                </div>

                {(categoryNotes[activeCategory] || groups.some((group) => groupNotes[group])) && (
                  <div className="portfolio-asset-notes">
                    <div className="portfolio-asset-group-notes">
                      {groups.map((group) => (
                        <p key={group} className={group === selected.group ? "" : "inactive"}>
                          {groupNotes[group] && (
                            <>
                              <strong>{group}:</strong> {groupNotes[group]}
                            </>
                          )}
                        </p>
                      ))}
                    </div>
                    <p>{categoryNotes[activeCategory]}</p>
                  </div>
                )}
                <p id={`asset-viewer-${type}-hint`} className="portfolio-asset-hint">
                  Use ← → to browse and Esc to close. You can also click outside this panel.
                </p>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
