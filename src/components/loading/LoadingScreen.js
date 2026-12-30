import React, { useEffect, useState } from "react";

// The page fonts. If they arrive after the page is shown, the menu and text jump.
const FONTS = ['400 16px "Silkscreen"', '700 16px "Silkscreen"', '16px "VT323"', '16px "Press Start 2P"'];
// Show the page anyway if the fonts take longer than this.
const FONT_WAIT_MS = 4000;

const LoadingScreen = ({ onFinish, leaving }) => {
  const [progress, setProgress] = useState(0);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    // Simulated progress fills the bar in about 0.8 s; it does not measure asset downloads.
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 2;
        if (next >= 100) {
          clearInterval(interval);
          return 100;
        }
        return next;
      });
    }, 16);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const ready = () => setFontsReady(true);
    const limit = setTimeout(ready, FONT_WAIT_MS);
    if (document.fonts?.load) Promise.all(FONTS.map((font) => document.fonts.load(font))).then(ready, ready);
    else ready();
    return () => clearTimeout(limit);
  }, []);

  useEffect(() => {
    if (progress < 100 || !fontsReady) return undefined;
    // Show the completed state for a moment before entering the app.
    const timeout = setTimeout(onFinish, 300);
    return () => clearTimeout(timeout);
  }, [progress, fontsReady, onFinish]);

  return (
    <div className={`loading-screen${leaving ? " is-leaving" : ""}`}>
      <div className="loading-wheel"></div>
      {progress === 100 ? (
        <div className="loading-complete">LOADING COMPLETE</div>
      ) : (
        <div className="loading-text">LOADING {progress}%</div>
      )}
      <div className="loading-bar">
        <div className="loading-bar-inner" style={{ width: `${progress}%` }}></div>
      </div>
    </div>
  );
};

export default LoadingScreen;
