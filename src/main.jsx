import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {BrowserRouter} from "react-router-dom";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

import App from "@/app.jsx";

import "@/styles/index.css";
import "@/styles/bootstrap-cerulean.min.css";
import "@/styles/custom-colors.css";
import "bootstrap-icons/font/bootstrap-icons.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App/>
    </BrowserRouter>
  </StrictMode>,
);
