// src/guards/RequireOnboarding.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useGetMiPerfilQuery } from "../store/usuario/usuariosApi";
import { useAuth } from "../hooks/useAuth";

const readLocalFlag = () => {
  const a = localStorage.getItem("perfilCompletado");
  const b = localStorage.getItem("onboardingCompleted");
  if (a === "true" || b === "true") return true;
  if (a === "false" || b === "false") return false;
  return null;
};

const setLocalFlag = (val) => {
  const s = val ? "true" : "false";
  localStorage.setItem("perfilCompletado", s);
  localStorage.setItem("onboardingCompleted", s);
};

function useNeedsOnboarding(enabled) {
  const { data, isLoading, isError } = useGetMiPerfilQuery(undefined, {
    skip: !enabled,
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const [tick, setTick] = useState(0);

  useEffect(() => {
    const onStorage = () => setTick((t) => t + 1);
    const onCustom = () => setTick((t) => t + 1);
    window.addEventListener("storage", onStorage);
    window.addEventListener("onboarding:completed", onCustom);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("onboarding:completed", onCustom);
    };
  }, []);

  return useMemo(() => {
    const local = readLocalFlag();
    if (local === true) return { needs: false, loading: false, error: false };
    if (local === false) return { needs: true, loading: false, error: false };

    // Sin dato local → usamos backend
    if (data?.perfilCompletado === true) {
      setLocalFlag(true);
      return { needs: false, loading: false, error: false };
    }
    if (data?.perfilCompletado === false) {
      setLocalFlag(false);
      return { needs: true, loading: false, error: false };
    }

    return { needs: true, loading: isLoading, error: isError };
  }, [data, isLoading, isError, tick]);
}

/**
 * Guard genérico:
 * - normal: si necesita onboarding → redirige a /onboarding
 * - inverse: si YA completó → redirige a /dashboard
 */
const RequireOnboarding = ({ children, inverse = false }) => {
  const { isAuthenticated } = useAuth();
  const { needs, loading } = useNeedsOnboarding(isAuthenticated);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="text-gray-600">Verificando perfil…</span>
      </div>
    );
  }

  if (inverse) {
    // /onboarding → si YA completó, a dashboard
    return needs ? children : <Navigate to="/dashboard" replace />;
  }

  // Rutas protegidas → si necesita, a onboarding
  return needs ? <Navigate to="/onboarding" replace /> : children;
};

export default RequireOnboarding;
