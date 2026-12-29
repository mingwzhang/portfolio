import React, { useCallback, useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import "./styles";
import App from "./App";
import LoadingScreen from "./components/loading/LoadingScreen";

const LOADING_FADE_MS = 250; // matches .loading-screen.is-leaving in loading.css

const RootComponent = () => {
  const [stage, setStage] = useState("loading"); // then "leaving", then "done"
  const finish = useCallback(() => setStage((current) => (current === "loading" ? "leaving" : current)), []);

  useEffect(() => {
    if (stage !== "leaving") return undefined;
    const timer = setTimeout(() => setStage("done"), LOADING_FADE_MS);
    return () => clearTimeout(timer);
  }, [stage]);

  return (
    <>
      {stage !== "loading" && <App />}
      {stage !== "done" && <LoadingScreen onFinish={finish} leaving={stage === "leaving"} />}
    </>
  );
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <RootComponent />
  </React.StrictMode>,
);
