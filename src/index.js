import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import "./styles";
import App from "./App";
import LoadingScreen from "./components/loading/LoadingScreen";

const RootComponent = () => {
  const [loading, setLoading] = useState(true);
  return loading ? <LoadingScreen onFinish={() => setLoading(false)} /> : <App />;
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <RootComponent />
  </React.StrictMode>,
);
