import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const contenedorRaiz = document.getElementById("root");
if (contenedorRaiz) {
  createRoot(contenedorRaiz).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
