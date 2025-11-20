// src/pages/ModoUsuarioPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAsignarRolMutation } from "../store/usuario/usuariosApi";
import { useAuth } from "../hooks/useAuth";

const ModoUsuarioPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [asignarRol, { isLoading }] = useAsignarRolMutation();
  const [seleccion, setSeleccion] = useState(null); // "BUSCADOR" | "PROVEEDOR"
  const [error, setError] = useState(null);

  const handleContinuar = async () => {
    if (!seleccion || !user) return;
    setError(null);
    try {
      await asignarRol({ usuarioId: user.id, rol: seleccion }).unwrap();

      if (seleccion === "BUSCADOR") {
        navigate("/onboarding", { replace: true });
      } else if (seleccion === "PROVEEDOR") {
        navigate("/publicar", { replace: true });
      }
    } catch (e) {
      console.error("Error asignando rol:", e);
      setError("Ocurrió un problema al guardar tu elección. Inténtalo de nuevo.");
    }
  };

  const CardOpcion = ({ value, title, emoji, description }) => {
    const selected = seleccion === value;
    return (
      <button
        type="button"
        onClick={() => setSeleccion(value)}
        className={[
          "w-full text-left rounded-2xl border px-4 py-4 sm:px-6 sm:py-5 transition shadow-sm hover:shadow-lg bg-white/90 backdrop-blur",
          selected
            ? "border-purple-600 ring-2 ring-purple-500/40"
            : "border-gray-200 hover:border-purple-300",
        ].join(" ")}
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-50 text-2xl">
            {emoji}
          </div>
          <div className="flex-1">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center gap-2">
              {title}
              {selected && (
                <span className="inline-flex items-center rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
                  Seleccionado
                </span>
              )}
            </h3>
            <p className="mt-1 text-sm text-gray-600">{description}</p>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-500 flex items-center justify-center px-4 py-6">
      <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" />
      <div className="relative z-10 w-full max-w-2xl">
        <div className="rounded-3xl bg-white/95 shadow-2xl border border-white/60 overflow-hidden">
          <div className="px-6 sm:px-8 pt-6 sm:pt-8 pb-3 border-b border-gray-100">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-purple-500 mb-1">
              Bienvenido a UniStay
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900">
              ¿Cómo quieres usar la plataforma?
            </h2>
            <p className="mt-2 text-sm text-gray-600 max-w-xl">
              Elige una opción para personalizar tu experiencia.
            </p>
          </div>

          <div className="px-6 sm:px-8 py-5 sm:py-6 space-y-4">
            <CardOpcion
              value="BUSCADOR"
              emoji="🧑‍🎓"
              title="Estoy buscando alojamiento"
              description="Completa tu perfil para encontrar alojamientos y compañeros compatibles."
            />
            <CardOpcion
              value="PROVEEDOR"
              emoji="🏡"
              title="Quiero publicar un alojamiento"
              description="Publica tu habitación o departamento y recibe solicitudes de estudiantes."
            />
            {error && (
              <div className="mt-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>

          <div className="px-6 sm:px-8 pb-6 sm:pb-7 pt-3 border-t border-gray-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-gray-500">
              Podrás cambiar tu rol más adelante si lo necesitas.
            </p>
            <button
              type="button"
              onClick={handleContinuar}
              disabled={!seleccion || isLoading}
              className={[
                "inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold shadow-md transition",
                !seleccion || isLoading
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-gradient-to-r from-purple-600 to-blue-500 text-white hover:brightness-110",
              ].join(" ")}
            >
              {isLoading ? "Guardando..." : "Continuar"}
              {!isLoading && (
                <span className="ml-2 text-base" aria-hidden="true">
                  →
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModoUsuarioPage;
