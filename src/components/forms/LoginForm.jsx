import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLoginMutation } from "../../store/authApi";
import { useDispatch } from "react-redux";
import { setCredentials } from "../../store/authSlice";

import { Mail, Eye, EyeOff, Loader2 } from "lucide-react";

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
        localStorage.setItem("token", response.token);

        const roles = response.usuario.roles || [];
        const perfilCompletado = response.usuario.perfilCompletado === true;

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

        dispatch(
          setCredentials({ user: response.usuario, token: response.token })
        );

        if (roles.length === 0) return navigate("/modo", { replace: true });

        if (roles.includes("BUSCADOR") && !perfilCompletado)
          return navigate("/onboarding", { replace: true });

        if (roles.includes("BUSCADOR") && perfilCompletado)
          return navigate("/dashboard", { replace: true });

        if (roles.includes("PROVEEDOR"))
          return navigate("/publicar", { replace: true });

        return navigate("/modo", { replace: true });
      }
    } catch (err) {
      console.error("Error en login:", err);
    }
  };

  return (
    <div className="min-h-[70vh] grid place-items-center bg-gray-50">
      <div className="w-full max-w-md">
        <div className="relative rounded-2xl border border-gray-200 bg-white shadow-lg p-8">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 h-12 w-12 grid place-items-center rounded-full bg-blue-600 text-white text-xl font-bold">
              U
            </div>
            <h3 className="text-2xl font-semibold text-gray-900">
              Iniciar sesión
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Bienvenido de vuelta a UniStay
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error?.data?.message || "Error al iniciar sesión"}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-800">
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
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none"
                />
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-800">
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
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none pr-12"
                />

                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-sm text-gray-600 hover:bg-gray-100"
                >
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="mt-2 flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  Recuérdame
                </label>

                <button
                  type="button"
                  className="text-sm font-medium text-blue-700 hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-3 shadow transition disabled:opacity-70"
            >
              {loginLoading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="animate-spin" size={18} />
                  Iniciando sesión…
                </span>
              ) : (
                "Iniciar sesión"
              )}
            </button>
          </form>

          {/* Switch */}
          <div className="mt-6 text-center text-sm text-gray-700">
            ¿No tienes una cuenta?{" "}
            <button
              onClick={() => navigate("/register")}
              className="font-semibold text-blue-700 hover:underline"
            >
              Regístrate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
