import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { CrmProvider } from "./data/CrmContext";
import { ToastProvider } from "./components/ui/Toast";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <CrmProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </CrmProvider>
    </BrowserRouter>
  </StrictMode>,
);
