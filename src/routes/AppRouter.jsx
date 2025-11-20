import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import AuthLayout from "../components/ui/AuthLayout";
import LoginForm from "../components/forms/LoginForm";
import RegisterForm from "../components/forms/RegisterForm";
import Dashboard from "../pages/DashboardPage";
import OnboardingPage from "../pages/OnboardingPage";
import RequireOnboarding from "../guards/RequireOnboarding";
import ModoUsuarioPage from "../pages/ModoUsuarioPage";
import ProveedorDashboardPage from "../pages/ProveedorDashboardPage";

export default function AppRouter() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/modo"
        element={
          isAuthenticated ? (
            <ModoUsuarioPage />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/login"
        element={
          <AuthLayout currentForm="login">
            <LoginForm />
          </AuthLayout>
        }
      />

      <Route
        path="/register"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthLayout currentForm="register">
              <RegisterForm />
            </AuthLayout>
          )
        }
      />

      {/* ONBOARDING: visible solo si NO ha completado */}
      <Route
        path="/onboarding"
        element={
          isAuthenticated ? (
            <RequireOnboarding inverse>
              <OnboardingPage />
            </RequireOnboarding>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* DASHBOARD protegido + requiere onboarding completo */}
      <Route
        path="/dashboard"
        element={
          isAuthenticated ? (
            <RequireOnboarding>
              <Dashboard />
            </RequireOnboarding>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/publicar"
        element={
          isAuthenticated ? (
            <ProveedorDashboardPage />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
