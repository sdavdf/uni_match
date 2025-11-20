import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLoginMutation } from "../../store/authApi";
import { useDispatch } from "react-redux";
import { setCredentials } from "../../store/authSlice";

const LoginForm = () => {
  const [login, { isLoading: loginLoading, error }] = useLoginMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showPwd, setShowPwd] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await login(formData).unwrap();

      if (response.usuario && response.token) {
        // Guardar token
        localStorage.setItem("token", response.token);

        const roles = response.usuario.roles || [];
        const perfilCompletado = response.usuario.perfilCompletado === true;

        console.log("🎯 Roles del usuario después del login:", roles);

        // Persistir estado local
        localStorage.setItem(
          "perfilCompletado",
          perfilCompletado ? "true" : "false"
        );
        localStorage.setItem(
          "onboardingCompleted",
          perfilCompletado ? "true" : "false"
        );

        if (perfilCompletado) {
          window.dispatchEvent(new Event("onboarding:completed"));
        }

        // Guardar en Redux
        dispatch(setCredentials({ user: response.usuario, token: response.token }));

        // ============================
        // 🚀 LÓGICA DE NAVEGACIÓN
        // ============================

        if (roles.length === 0) {
          // Usuario recién registrado → elegir rol
          console.log("➡ Redirigiendo a /modo (sin roles)");
          return navigate("/modo", { replace: true });
        }

        if (roles.includes("BUSCADOR") && !perfilCompletado) {
          console.log("➡ Redirigiendo a /onboarding (BUSCADOR sin perfil)");
          return navigate("/onboarding", { replace: true });
        }

        if (roles.includes("BUSCADOR") && perfilCompletado) {
          console.log("➡ Redirigiendo a /dashboard (BUSCADOR con perfil)");
          return navigate("/dashboard", { replace: true });
        }

        if (roles.includes("PROVEEDOR")) {
          console.log("➡ Redirigiendo a /publicar (PROVEEDOR)");
          return navigate("/publicar", { replace: true });
        }

        // Fallback raro: si llega aquí, mándalo a /modo por si acaso
        console.log("⚠️ Caso no esperado, mandando a /modo");
        return navigate("/modo", { replace: true });
      }
    } catch (err) {
      console.error("Error en login:", err);
    }
  };

  return (
    <div className="min-h-[70vh] grid place-items-center">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="relative rounded-2xl border border-white/20 bg-white/70 backdrop-blur-xl shadow-xl p-8">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 h-12 w-12 grid place-items-center rounded-full bg-gradient-to-br from-purple-600 to-blue-500 text-white text-xl font-bold">
              U
            </div>
            <h3 className="text-2xl font-semibold text-gray-900">Iniciar sesión</h3>
            <p className="mt-1 text-sm text-gray-600">Bienvenido de vuelta a UniStay</p>
          </div>

          {/* Error global */}
          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error?.data?.message || "Error al iniciar sesión"}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-800">
                Correo electrónico
              </label>
              <div className="mt-2 relative">
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="tu@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/20"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  ✉️
                </span>
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-800">
                Contraseña
              </label>
              <div className="mt-2 relative">
                <input
                  id="password"
                  type={showPwd ? "text" : "password"}
                  name="password"
                  placeholder="********"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/20 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-3 py-1 text-sm text-gray-600 hover:bg-gray-100"
                  aria-label={showPwd ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showPwd ? "🙈" : "👁️"}
                </button>
              </div>

              <div className="mt-2 flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  Recuérdame
                </label>
                <button
                  type="button"
                  className="text-sm font-medium text-purple-600 hover:text-purple-700"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loginLoading}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-500 px-4 py-3 font-semibold text-white shadow-lg shadow-purple-600/20 transition hover:brightness-110 disabled:opacity-70"
            >
              {loginLoading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-r-transparent" />
                  Iniciando sesión…
                </>
              ) : (
                <>
                  Iniciar Sesión
                  <span className="transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </>
              )}
            </button>
          </form>

          {/* Switch */}
          <div className="mt-6 text-center text-sm text-gray-700">
            ¿No tienes una cuenta?{" "}
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="font-semibold text-purple-600 hover:text-purple-700"
            >
              Regístrate
            </button>
          </div>
        </div>

        {/* Fondo sutil */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-red-50 via-white to-blue-50" />
      </div>
    </div>
  );
};

export default LoginForm;
