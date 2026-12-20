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
import Layout from "./components/Layout";
import BackendWakeup from "./components/BackendWakeup";
import CalendarSetup from "./pages/CalendarSetup";
import Analytics from "./pages/Analytics";
import Login from "./pages/Login";
import Workouts from "./pages/Workouts";
import Calendar from "./pages/Calendar";
import Settings from "./pages/Settings";
import Exercises from "./pages/Exercises";
import { HealthSuccess, HealthError } from "./pages/HealthResult";
import FitbitHealth from "./pages/FitbitHealth";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import { workoutService } from "./services/workout";
import { config } from "./config";

import "./App.css";

export const CALENDAR_CACHE_KEY = "gymhub_selected_calendar_id";

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-neutral-950 text-white text-sm">
        Cargando…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (!user.has_calendar) {
    return (
      <CalendarSetup
        fetchCalendars={workoutService.getCalendars}
        onSelect={async (id) => {
          localStorage.setItem(CALENDAR_CACHE_KEY, id);
          await workoutService.setCalendar(id);
          await workoutService.syncAllFromCalendar().catch(() => {});
          window.location.href = "/";
        }}
        onCreateCalendar={async (name) => {
          // Only create the calendar and return it. Selecting it (setCalendar +
          // sync + continue) happens via onSelect after the user confirms.
          const created = await workoutService.createCalendar(name);
          return { id: created.id, summary: created.summary };
        }}
      />
    );
  }

  return <Layout>{children}</Layout>;
};

const AppContent: React.FC = () => {
  return (
    <Router>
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
              <FitbitHealth />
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
    </Router>
  );
};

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
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </AuthProvider>
      </GoogleOAuthProvider>
    </BackendWakeup>
  );
}

export default App;
