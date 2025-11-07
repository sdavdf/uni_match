import React, { useState } from "react";
import { useRegisterMutation } from "../../store/authApi";
import { useNavigate } from "react-router-dom";

const RegisterForm = () => {
  const navigate = useNavigate();
  const [register, { isLoading: registerLoading, error: registerError }] = useRegisterMutation();

  const [showPwd, setShowPwd] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    password: "",
    telefono: "",
  });

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await register(formData).unwrap();

      // Tu backend devuelve { id, email, ... } al registrar
      if (response.id && response.email) {
        // Feedback rápido (puedes usar un toast)
        // alert('¡Registro exitoso! Inicia sesión para continuar.');
        navigate("/login", { replace: true });
      } else {
        throw new Error("Respuesta del servidor incompleta");
      }
    } catch (err) {
      console.error("Error en registro:", err);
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
            <h3 className="text-2xl font-semibold text-gray-900">Crear cuenta</h3>
            <p className="mt-1 text-sm text-gray-600">Regístrate para comenzar</p>
          </div>

          {/* Error global */}
          {registerError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {registerError?.data?.message || "Error al crear la cuenta"}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nombre */}
            <div>
              <label htmlFor="nombre" className="block text-sm font-medium text-gray-800">
                Nombre completo
              </label>
              <div className="mt-2 relative">
                <input
                  id="nombre"
                  type="text"
                  name="nombre"
                  placeholder="Juan Pérez"
                  value={formData.nombre}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/20"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  🧑
                </span>
              </div>
            </div>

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

            {/* Row: contraseña / teléfono */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
              </div>

              {/* Teléfono */}
              <div>
                <label htmlFor="telefono" className="block text-sm font-medium text-gray-800">
                  Teléfono
                </label>
                <div className="mt-2 relative">
                  <input
                    id="telefono"
                    type="tel"
                    name="telefono"
                    placeholder="0999999999"
                    value={formData.telefono}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/20"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    ☎️
                  </span>
                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={registerLoading}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-500 px-4 py-3 font-semibold text-white shadow-lg shadow-purple-600/20 transition hover:brightness-110 disabled:opacity-70"
            >
              {registerLoading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-r-transparent" />
                  Creando cuenta…
                </>
              ) : (
                <>
                  Registrarse
                  <span className="transition-transform group-hover:translate-x-0.5">→</span>
                </>
              )}
            </button>
          </form>

          {/* Switch */}
          <div className="mt-6 text-center text-sm text-gray-700">
            ¿Ya tienes una cuenta?{" "}
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="font-semibold text-purple-600 hover:text-purple-700"
            >
              Inicia Sesión
            </button>
          </div>
        </div>

        {/* Fondo sutil */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-purple-50 via-yellow to-blue-50" />
      </div>
    </div>
  );
};

export default RegisterForm;
