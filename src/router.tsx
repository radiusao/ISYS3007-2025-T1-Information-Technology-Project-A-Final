import type { ReactNode, ReactElement } from "react";
import { Routes, Route, BrowserRouter } from "react-router-dom";
import VisitorLandingPage from "./pages/VisitorLandingPage";
import NotFoundPage from "./pages/NotFoundPage";
import ExplorePage from "./pages/ExplorePage";
import TenantPage from "./pages/TenantPage";
import TourPage from "./pages/TourPage";
// import ReviewPage from "./ARCHIVEDPAGES/ReviewPage";
import AboutPage from "./pages/AboutPage";
import ComponentsShowCasePage from "./Documentation/ComponentsShowCasePage";
import TourDetailPage from "./pages/TourDetailPage";
import EventDetailPage from "./pages/EventDetailPage";
import TenantDetailPage from "./pages/TenantDetailPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";

/**
 * Props for the AppRouter component
 */
interface AppRouterProps {
  children?: ReactNode;
}

/**
 * Main router configuration optimized for Netlify deployments.
 * This handles all application routes and includes proper basename
 * configuration for deployment.
 */
export function AppRouter({ children }: AppRouterProps): ReactElement {
  // For Netlify, we use root path as basename
  const basename = "/";

  return (
    <BrowserRouter basename={basename}>
      {children}
      <Routes>
        <Route path="/" element={<VisitorLandingPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/tours" element={<TourPage />} />
        <Route path="/tours/:url" element={<TourDetailPage />} />
        {/* <Route path="/event" element={<EventPage />} /> */}
        <Route path="/events/:url" element={<EventDetailPage />} />
        <Route path="/makers" element={<TenantPage />} />
        <Route path="/makers/:url" element={<TenantDetailPage />} />
        {/* <Route path="/review" element={<ReviewPage />} /> */}
        <Route path="/about" element={<AboutPage />} />
        <Route
          path="/component-show-case"
          element={<ComponentsShowCasePage />}
        />
        {/* Admin routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        {/* 404 error page */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
