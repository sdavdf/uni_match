import React, { useEffect, useMemo, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useGetMiPerfilQuery } from "../store/usuario/usuariosApi";

/* Utils */
const readLocalFlag = () => {
  const a = localStorage.getItem("perfilCompletado");
  const b = localStorage.getItem("onboardingCompleted");
  if (a === "true" || b === "true") return true;
  if (a === "false" || b === "false") return false;
  return null; // sin dato local
};

const setLocalFlag = (val) => {
  const str = val ? "true" : "false";
  localStorage.setItem("perfilCompletado", str);
  localStorage.setItem("onboardingCompleted", str);
};

/* ===== Guard 1: exige autenticación ===== */
export function RequireAuth() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}

/* Core hook para determinar si necesita onboarding */
function useNeedsOnboarding(enabled) {
  const { data: perfil, isLoading, isError } = useGetMiPerfilQuery(undefined, {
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

  const result = useMemo(() => {
    const local = readLocalFlag();
    if (local === true) return { needs: false, loading: false, error: false };
    if (local === false) return { needs: true, loading: false, error: false };

    // Sin dato local → usamos backend
    if (perfil?.perfilCompletado === true) {
      setLocalFlag(true);
      return { needs: false, loading: false, error: false };
    }
    if (perfil?.perfilCompletado === false) {
      setLocalFlag(false);
      return { needs: true, loading: false, error: false };
    }

    // Aún cargando/indeterminado
    return { needs: true, loading: isLoading, error: isError };
  }, [perfil, isLoading, isError, tick]);

  return result; // { needs, loading, error }
}

/* ===== Guard 2: requiere onboarding completo para acceder ===== */
export function RequireOnboarding() {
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

  return needs ? <Navigate to="/onboarding" replace /> : <Outlet />;
}

/* ===== Guard 3: si ya completó, bloquea /onboarding y redirige a /dashboard ===== */
export function RedirectIfOnboarded() {
  const { isAuthenticated } = useAuth();
  const { needs, loading } = useNeedsOnboarding(isAuthenticated);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="text-gray-600">Verificando perfil…</span>
      </div>
    );
  }

  // Si NO necesita onboarding → ya completó → a dashboard
  if (!needs) return <Navigate to="/dashboard" replace />;

  // Si necesita, deja ver /onboarding
  return <Outlet />;
}
