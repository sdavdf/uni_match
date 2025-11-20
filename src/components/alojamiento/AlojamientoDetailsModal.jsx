// src/components/alojamiento/AlojamientoDetailsModal.jsx
import React, { useMemo, useState } from "react";
import { useGetPerfilUsuarioQuery } from "../../store/usuario/usuariosApi";
import { useGetAlojamientoByIdQuery } from "../../store/alojamiento/alojamientoApi";

// 🔗 Ajusta esto si tu backend cambia de puerto o contexto
const API_BASE = "http://localhost:8084/api";

// Utilidades
const pick = (...vals) => vals.find(v => v !== undefined && v !== null && v !== "");

const asList = (v) => {
  if (!v) return [];
  if (Array.isArray(v)) return v;
  return String(v)
    .split(/[,;•\n]/g)
    .map(s => s.trim())
    .filter(Boolean);
};

// Construye la URL completa de la imagen
const getImageUrl = (file) => {
  if (!file) return "/default-housing.jpg";
  if (/^https?:\/\//i.test(file)) return file; // ya viene completa
  return `${API_BASE}/uploads/${file}`;
};

// Componente auxiliar para filas
const Row = ({ label, children }) => (
  <div className="flex items-start justify-between py-1">
    <span className="text-gray-600">{label}</span>
    <span className="text-gray-800 font-medium">{children ?? "—"}</span>
  </div>
);

export default function AlojamientoDetailsModal({
  open,
  onClose,
  alojamiento,
  alojamientoId
}) {
  // Queries
  const { data: aloFull } = useGetAlojamientoByIdQuery(alojamientoId, {
    skip: !alojamientoId
  });
  const alo = aloFull || alojamiento || {};

  // Estado para foto activa en la galería
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const fotos = Array.isArray(alo.fotos) ? alo.fotos : [];

  // Obtener información del propietario
  const ownerId = useMemo(
    () => pick(alo.publicadorId, alo.propietarioId, alo.usuarioId),
    [alo]
  );

  const { data: owner } = useGetPerfilUsuarioQuery(ownerId, {
    skip: !ownerId
  });

  // Datos mapeados
  const titulo = pick(alo.nombre, alo.titulo, "Alojamiento");
  const precio = pick(alo.precio, alo.precioMensual);
  const ubicacion = pick(alo.direccion, alo.ubicacion, alo.zona);
  const distancia = pick(alo.distancia);
  const habitaciones = pick(alo.habitaciones);
  const disponibilidad = pick(alo.disponibilidad);
  const calificacion = pick(alo.calificacion);
  const descripcion = pick(alo.descripcion, "—");
  const servicios = asList(pick(alo.caracteristicas, alo.servicios, alo.amenities));
  const reglas = asList(alo.reglas);

  // Información del propietario
  const ownerNombre =
    pick(
      alo.publicadorNombre,
      owner?.nombreCompleto,
      owner?.nombre,
      `${owner?.nombres ?? ""} ${owner?.apellidos ?? ""}`.trim()
    ) || "—";

  const ownerEmail = pick(owner?.email, owner?.correo) || "—";
  const ownerTelefono = pick(owner?.telefono, owner?.celular, owner?.phone) || "—";

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-lg">
        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900">{titulo}</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-lg"
          >
            ✕
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6 space-y-6">
          {/* 🖼 Galería de fotos */}
          {fotos.length > 0 && (
            <div className="space-y-3">
              {/* Imagen principal */}
              <div className="w-full aspect-video rounded-xl overflow-hidden border border-gray-200 bg-gray-100">
                <img
                  src={getImageUrl(fotos[activePhotoIndex])}
                  alt={`${titulo} - foto ${activePhotoIndex + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Thumbnails */}
              {fotos.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {fotos.map((foto, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      className={`relative flex-shrink-0 w-20 h-16 rounded-lg overflow-hidden border ${
                        activePhotoIndex === idx
                          ? "border-purple-500 ring-2 ring-purple-300"
                          : "border-gray-200 hover:border-purple-300"
                      }`}
                    >
                      <img
                        src={getImageUrl(foto)}
                        alt={`Miniatura ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Información básica y propietario */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Información del alojamiento */}
            <div className="border rounded-xl p-5">
              <h4 className="font-semibold text-gray-900 mb-3">Información</h4>
              <Row label="Precio:">
                {precio !== undefined ? `$${precio}` : "—"}
              </Row>
              <Row label="Ubicación:">{ubicacion}</Row>
              <Row label="Distancia:">
                {distancia !== undefined ? `${distancia} km` : "—"}
              </Row>
              <Row label="Habitaciones:">{habitaciones ?? "—"}</Row>
              <Row label="Disponibilidad:">{disponibilidad ?? "—"}</Row>
              <Row label="Calificación:">{calificacion ?? "—"}</Row>
            </div>

            {/* Información del propietario */}
            <div className="border rounded-xl p-5">
              <h4 className="font-semibold text-gray-900 mb-3">Propietario</h4>
              <Row label="Nombre:">{ownerNombre}</Row>
              <Row label="Email:">{ownerEmail}</Row>
              <Row label="Teléfono:">{ownerTelefono}</Row>
            </div>
          </div>

          {/* Servicios y reglas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Servicios */}
            <div className="border rounded-xl p-5">
              <h4 className="font-semibold text-gray-900 mb-3">Servicios</h4>
              {servicios.length ? (
                <ul className="list-disc pl-5 space-y-1 text-gray-800">
                  {servicios.map((servicio, index) => (
                    <li key={index}>{servicio}</li>
                  ))}
                </ul>
              ) : (
                <span className="text-gray-500">—</span>
              )}
            </div>

            {/* Reglas */}
            <div className="border rounded-xl p-5">
              <h4 className="font-semibold text-gray-900 mb-3">Reglas</h4>
              {reglas.length ? (
                <ul className="list-disc pl-5 space-y-1 text-gray-800">
                  {reglas.map((regla, index) => (
                    <li key={index}>{regla}</li>
                  ))}
                </ul>
              ) : (
                <span className="text-gray-500">—</span>
              )}
            </div>
          </div>

          {/* Descripción */}
          <div className="border rounded-xl p-5">
            <h4 className="font-semibold text-gray-900 mb-3">Descripción</h4>
            <p className="text-gray-800">{descripcion}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
