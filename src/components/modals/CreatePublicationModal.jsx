import React, { useState, useEffect } from "react";
import { useCreateAlojamientoMutation } from "../../store/alojamiento/alojamientoApi";

const CreatePublicationModal = ({ onClose }) => {
  const [createAlojamiento, { isLoading }] = useCreateAlojamientoMutation();

  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    distancia: "",
    habitaciones: "",
    disponibilidad: "Disponible",
    calificacion: "",
    direccion: "",
    longitud: "",
    fotos: [],
    caracteristicas: [],
  });

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [nuevaFoto, setNuevaFoto] = useState("");
  const [nuevaCaracteristica, setNuevaCaracteristica] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFiles = (files) => {
    const arr = Array.from(files || []).filter((f) =>
      f.type.startsWith("image/"),
    );
    if (!arr.length) return;

    setSelectedFiles((prev) => [...prev, ...arr]);
    const newPreviews = arr.map((file) => URL.createObjectURL(file));
    setPreviewUrls((prev) => [...prev, ...newPreviews]);
  };

  const handleFileInputChange = (e) => handleFiles(e.target.files);
  const handleDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const removeSelectedFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  useEffect(
    () => () => previewUrls.forEach((url) => URL.revokeObjectURL(url)),
    [previewUrls],
  );

  const agregarFoto = () => {
    if (nuevaFoto.trim()) {
      setFormData((prev) => ({
        ...prev,
        fotos: [...prev.fotos, nuevaFoto.trim()],
      }));
      setNuevaFoto("");
    }
  };

  const eliminarFoto = (index) => {
    setFormData((prev) => ({
      ...prev,
      fotos: prev.fotos.filter((_, i) => i !== index),
    }));
  };

  const agregarCaracteristica = () => {
    if (nuevaCaracteristica.trim()) {
      setFormData((prev) => ({
        ...prev,
        caracteristicas: [...prev.caracteristicas, nuevaCaracteristica.trim()],
      }));
      setNuevaCaracteristica("");
    }
  };

  const eliminarCaracteristica = (index) => {
    setFormData((prev) => ({
      ...prev,
      caracteristicas: prev.caracteristicas.filter((_, i) => i !== index),
    }));
  };

  const uploadImages = async () => {
    if (!selectedFiles.length) return [];

    const fd = new FormData();
    selectedFiles.forEach((file) => fd.append("files", file));

    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:8084/api/uploads/alojamientos", {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: fd,
    });

    if (!res.ok) throw new Error("Error subiendo imágenes");

    const data = await res.json();
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.files)) return data.files;
    return [];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const uploadedNames = await uploadImages();

      const fotosLimpias = [
        ...formData.fotos.filter((f) => f && f.trim() !== ""),
        ...uploadedNames,
      ];

      const datosEnvio = {
        ...formData,
        precio: parseFloat(formData.precio),
        distancia: parseFloat(formData.distancia),
        habitaciones: parseInt(formData.habitaciones, 10),
        calificacion: formData.calificacion
          ? parseFloat(formData.calificacion)
          : 0,
        fotos: fotosLimpias,
      };

      await createAlojamiento(datosEnvio).unwrap();
      onClose();
    } catch (error) {
      console.error("Error creando publicación:", error);
      alert(
        error?.data?.message ||
          error?.message ||
          "No se pudo crear el alojamiento",
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-gray-200">
        {/* HEADER */}
        <div className="flex justify-between items-center p-6 border-b bg-white sticky top-0 z-10">
          <h2 className="text-2xl font-semibold text-gray-900">
            Publicar alojamiento
          </h2>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center border hover:bg-gray-100 text-gray-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Inputs */}
            <div className="space-y-4">
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Nombre del alojamiento"
                className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                placeholder="Descripción"
                className="w-full border rounded-xl px-4 py-3 h-28 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <input
                type="number"
                name="precio"
                value={formData.precio}
                onChange={handleChange}
                placeholder="Precio mensual"
                className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <input
                type="number"
                name="distancia"
                value={formData.distancia}
                onChange={handleChange}
                placeholder="Distancia a la universidad (km)"
                className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <input
                type="number"
                name="habitaciones"
                value={formData.habitaciones}
                onChange={handleChange}
                placeholder="Número de habitaciones"
                className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <select
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Selecciona una zona cercana a la UCE</option>

                <option value="miraflores">
                  Miraflores / Ciudadela Universitaria (🔸~ &lt; 0.5 km)
                </option>

                <option value="la_gasca">La Gasca (🔸~ 0.5 – 1 km)</option>

                <option value="las_casas">Las Casas (🔸~ 0.8 – 1.2 km)</option>

                <option value="santa_clara">
                  Santa Clara / Plaza Santa Clara (🔸~ 0.5 – 1.0 km)
                </option>

                <option value="el_ejido">
                  El Ejido / Parque El Ejido (🔸~ 1.5 – 2 km)
                </option>

                <option value="centro_historico">
                  Centro Histórico / Centro Norte (🔸~ 1.2 – 2 km)
                </option>

                <option value="la_floresta">
                  La Floresta (🔸~ 2.5 – 4 km)
                </option>

                <option value="itchimbia">
                  Itchimbía / La Alameda (🔸~ 0.8 – 1.5 km · Fac. Medicina)
                </option>
              </select>
            </div>

            {/* IMAGENES */}
            <div className="space-y-3">
              <p className="font-medium text-gray-800">Imágenes</p>

              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer hover:bg-gray-50"
              >
                <label className="cursor-pointer text-blue-600 font-medium">
                  Haz clic o arrastra tus imágenes
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileInputChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {previewUrls.map((url, i) => (
                  <div key={i} className="relative">
                    <img
                      src={url}
                      alt=""
                      className="w-full h-28 object-cover rounded-xl border"
                    />
                    <button
                      type="button"
                      onClick={() => removeSelectedFile(i)}
                      className="absolute top-2 right-2 bg-white rounded-full shadow p-1"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* FOTOS POR URL */}
          <div className="space-y-3">
            <p className="font-medium text-gray-800">Fotos por URL</p>

            <div className="flex gap-2">
              <input
                type="text"
                value={nuevaFoto}
                onChange={(e) => setNuevaFoto(e.target.value)}
                placeholder="URL de imagen"
                className="flex-1 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={agregarFoto}
                className="px-4 rounded-xl border bg-blue-600 text-white font-medium"
              >
                Añadir
              </button>
            </div>

            <ul className="space-y-1">
              {formData.fotos.map((foto, i) => (
                <li
                  key={i}
                  className="flex justify-between items-center text-sm border rounded-lg px-3 py-2"
                >
                  {foto}
                  <button
                    type="button"
                    onClick={() => eliminarFoto(i)}
                    className="text-red-600"
                  >
                    Eliminar
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* CARACTERISTICAS */}
          <div className="space-y-3">
            <p className="font-medium text-gray-800">Características</p>

            <div className="flex gap-2">
              <input
                type="text"
                value={nuevaCaracteristica}
                onChange={(e) => setNuevaCaracteristica(e.target.value)}
                placeholder="Ej. WiFi, agua caliente, amoblado"
                className="flex-1 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={agregarCaracteristica}
                className="px-4 rounded-xl border bg-blue-600 text-white font-medium"
              >
                Añadir
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {formData.caracteristicas.map((c, i) => (
                <span
                  key={i}
                  className="bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full flex items-center gap-2"
                >
                  {c}
                  <button
                    type="button"
                    onClick={() => eliminarCaracteristica(i)}
                    className="text-blue-700"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* BOTON */}
          <div className="pt-4 border-t flex justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium px-6 py-3 rounded-xl"
            >
              {isLoading ? "Publicando…" : "Publicar alojamiento"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePublicationModal;
