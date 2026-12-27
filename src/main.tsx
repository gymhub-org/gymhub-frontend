import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import { MotionConfig } from "framer-motion";
// Inter is served by GymHub itself, so no visitor IP reaches a font provider. The browser
// only downloads the subsets and styles the page uses.
import "@fontsource-variable/inter/opsz.css";
import "@fontsource-variable/inter/opsz-italic.css";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </React.StrictMode>,
);
