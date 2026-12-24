import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { I18nProvider } from "./i18n/I18nContext";
import Layout from "./components/Layout";
import BackendWakeup from "./components/BackendWakeup";
import Analytics from "./pages/Analytics";
import Login from "./pages/Login";
import Workouts from "./pages/Workouts";
import Calendar from "./pages/Calendar";
import Settings from "./pages/Settings";
import Exercises from "./pages/Exercises";
import { HealthSuccess, HealthError } from "./pages/HealthResult";
import HealthPage from "./pages/HealthPage";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import { config } from "./config";

import "./App.css";
import { useT } from "./i18n/I18nContext";

export const CALENDAR_CACHE_KEY = "gymhub_selected_calendar_id";

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading } = useAuth();
  const { t } = useT();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-neutral-950 text-white text-sm">
        {t("common.loading")}
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  // A Calendar is optional: it is connected from Settings, never required here.
  return <Layout>{children}</Layout>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/terms" element={<TermsOfService />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        }
      />
      <Route
        path="/workouts"
        element={
          <ProtectedRoute>
            <Workouts />
          </ProtectedRoute>
        }
      />
      <Route
        path="/calendar"
        element={
          <ProtectedRoute>
            <Calendar />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ejercicios"
        element={
          <ProtectedRoute>
            <Exercises />
          </ProtectedRoute>
        }
      />
      <Route
        path="/salud"
        element={
          <ProtectedRoute>
            <HealthPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/health-success"
        element={
          <ProtectedRoute>
            <HealthSuccess />
          </ProtectedRoute>
        }
      />
      <Route
        path="/health-error"
        element={
          <ProtectedRoute>
            <HealthError />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

const AppContent: React.FC = () => (
  <Router>
    <AppRoutes />
  </Router>
);

function App() {
  const googleClientId = config.googleClientId;
  if (!googleClientId) {
    throw new Error(
      "Missing Google client ID — set GOOGLE_CLIENT_ID in the container environment (or VITE_GOOGLE_CLIENT_ID in .env for local dev)",
    );
  }

  return (
    <BackendWakeup>
      <GoogleOAuthProvider clientId={googleClientId}>
        <AuthProvider>
          <I18nProvider>
            <ToastProvider>
              <AppContent />
            </ToastProvider>
          </I18nProvider>
        </AuthProvider>
      </GoogleOAuthProvider>
    </BackendWakeup>
  );
}

export default App;
