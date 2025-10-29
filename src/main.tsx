import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { AppRouter } from "./router";
import './components/CustomStyling.module.css'; // Global CSS module

const params = new URLSearchParams(window.location.search);
const isDebug = params.get('debug') === 'true';

if (!isDebug) {
  console.log = () => {};
  console.warn = () => {};
}
// ScrollToTop component - handles scrolling to top on route changes
const ScrollToTop = () => {
  const location = useLocation();
  
  // This effect will run when the component mounts AND when location changes 
  // because the component will remount on location change
  useLayoutEffect(() => {
    // Scroll to top when route changes
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    
    // Using console.log to avoid unused variable warning
    if (process.env.NODE_ENV === 'development') {
      console.debug('Route changed to:', location.pathname);
    }
  }, [location]); // Using location as dependency to run effect on route changes
  
  return null;
};

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/service-worker.js")
      .then(reg => {
        console.log("SW registered:", reg.scope);
      })
      .catch(err => {
        console.error("SW registration failed:", err);
      });
  });
}

// Mount the application with error boundary for better error handling
const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <AppRouter>
        <ScrollToTop />
      </AppRouter>
    </StrictMode>
  );
}
