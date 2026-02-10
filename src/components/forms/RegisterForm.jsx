import React, { useState } from "react";
import { useRegisterMutation } from "../../store/authApi";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";

import { FiUser, FiMail, FiPhone, FiEye, FiEyeOff, FiLock } from "react-icons/fi";

const RegisterForm = () => {
  const navigate = useNavigate();
  const [register, { isLoading: registerLoading, error: registerError }] =
    useRegisterMutation();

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
      if (response.id && response.email) {
        toast.success("¡Registro exitoso! Por favor inicia sesión.", {
          position: "top-right",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
        setTimeout(() => navigate("/login", { replace: true }), 2000);
      }
    } catch (err) {
      console.error("Error en registro:", err);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center relative">

      {/* Fondo sólido azul MUY suave */}
      <div className="absolute inset-0 -z-10 bg-blue-50" />

      <div className="w-full max-w-md">

        <div className="rounded-2xl border border-gray-200 bg-white shadow-2xl p-8">

          {/* Logo circular sólido azul */}
          <div className="text-center mb-6">
            <div className="mx-auto w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl font-bold shadow">
              U
            </div>
            <h3 className="text-2xl font-semibold mt-3 text-gray-900">
              Crear cuenta
            </h3>
            <p className="text-gray-600 text-sm">
              Únete y comienza ahora
            </p>
          </div>

          {registerError && (
            <div className="mb-4 rounded-lg border border-red-300 bg-red-100 px-4 py-3 text-sm text-red-700">
              {registerError?.data?.message || "Error al crear la cuenta"}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Nombre */}
            <div>
              <label className="text-sm font-medium">Nombre completo</label>
              <div className="mt-2 flex items-center gap-2 bg-white border rounded-xl px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-500">
                <FiUser className="text-gray-500" />
                <input
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Juan Pérez"
                  className="w-full outline-none"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="text-sm font-medium">Correo electrónico</label>
              <div className="mt-2 flex items-center gap-2 bg-white border rounded-xl px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-500">
                <FiMail className="text-gray-500" />
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="tu@email.com"
                  className="w-full outline-none"
                  required
                />
              </div>
            </div>

            {/* Contraseña */}
            <div>
              <label className="text-sm font-medium">Contraseña</label>
              <div className="mt-2 flex items-center gap-2 bg-white border rounded-xl px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-500">
                <FiLock className="text-gray-500" />
                <input
                  name="password"
                  type={showPwd ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="********"
                  className="w-full outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="text-gray-600"
                >
                  {showPwd ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            {/* Teléfono */}
            <div>
              <label className="text-sm font-medium">Teléfono</label>
              <div className="mt-2 flex items-center gap-2 bg-white border rounded-xl px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-500">
                <FiPhone className="text-gray-500" />
                <input
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  placeholder="0999999999"
                  className="w-full outline-none"
                  required
                />
              </div>
            </div>

            {/* Botón principal azul sólido */}
            <button
              disabled={registerLoading}
              className="w-full py-3 rounded-xl bg-blue-600 text-white font-semibold shadow hover:bg-blue-700 transition disabled:opacity-70"
            >
              {registerLoading ? "Creando cuenta..." : "Registrarse"}
            </button>
          </form>

          <p className="text-center mt-4 text-sm text-gray-700">
            ¿Ya tienes cuenta?{" "}
            <button
              onClick={() => navigate("/login")}
              className="text-blue-600 font-semibold hover:underline"
            >
              Inicia sesión
            </button>
          </p>
        </div>
      </div>
          {/* Toast container */}
      <ToastContainer />
    </div>
  );
};

export default RegisterForm;
