import React, { useMemo, useState } from "react";
import { useGetPerfilUsuarioQuery } from "../../store/usuario/usuariosApi";
import { useGetAlojamientoByIdQuery } from "../../store/alojamiento/alojamientoApi";
import { X, BedDouble, MapPin, Star, Home, DollarSign, User } from "lucide-react";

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

const getImageUrl = (file) => {
  if (!file) return "/default-housing.jpg";
  if (/^https?:\/\//i.test(file)) return file;
  return `${API_BASE}/uploads/${file}`;
};

const Row = ({ label, children }) => (
  <div className="flex items-start justify-between py-1">
    <span className="text-gray-600">{label}</span>
    <span className="text-gray-900 font-semibold">{children ?? "—"}</span>
  </div>
);

export default function AlojamientoDetailsModal({
  open,
  onClose,
  alojamiento,
  alojamientoId
}) {

  const { data: aloFull } = useGetAlojamientoByIdQuery(alojamientoId, {
    skip: !alojamientoId
  });

  const alo = aloFull || alojamiento || {};

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const fotos = Array.isArray(alo.fotos) ? alo.fotos : [];

  const ownerId = useMemo(
    () => pick(alo.publicadorId, alo.propietarioId, alo.usuarioId),
    [alo]
  );

  const { data: owner } = useGetPerfilUsuarioQuery(ownerId, {
    skip: !ownerId
  });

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
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-xl border border-gray-200 animate-in fade-in duration-200">

        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Home className="w-6 h-6 text-blue-600" />
            {titulo}
          </h3>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-200 text-gray-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">

          {/* Gallery */}
          {fotos.length > 0 && (
            <div className="space-y-3">
              <div className="w-full aspect-video rounded-xl overflow-hidden border">
                <img
                  src={getImageUrl(fotos[activePhotoIndex])}
                  className="w-full h-full object-cover"
                />
              </div>

              {fotos.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {fotos.map((foto, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      className={`relative flex-shrink-0 w-24 h-16 rounded-lg overflow-hidden border transition ${
                        activePhotoIndex === idx
                          ? "border-blue-500 ring-2 ring-blue-200"
                          : "border-gray-200 hover:border-blue-300"
                      }`}
                    >
                      <img
                        src={getImageUrl(foto)}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Info grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div className="border rounded-xl p-5">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-blue-600" />
                Información
              </h4>

              <Row label="💲 Precio:">
                {precio !== undefined ? `$${precio}` : "—"}
              </Row>

              <Row label="📍 Ubicación:">{ubicacion}</Row>

              <Row label="📏 Distancia:">
                {distancia !== undefined ? `${distancia} km` : "—"}
              </Row>

              <Row label="🛏 Habitaciones:">{habitaciones ?? "—"}</Row>
              <Row label="📦 Disponibilidad:">{disponibilidad ?? "—"}</Row>

              <Row label="⭐ Calificación:">{calificacion ?? "—"}</Row>
            </div>

            <div className="border rounded-xl p-5">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Propietario
              </h4>

              <Row label="👤 Nombre:">{ownerNombre}</Row>
              <Row label="✉️ Email:">{ownerEmail}</Row>
              <Row label="📞 Teléfono:">{ownerTelefono}</Row>
            </div>
          </div>

          {/* Lists */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div className="border rounded-xl p-5">
              <h4 className="font-semibold text-gray-900 mb-3">Servicios</h4>

              {servicios.length ? (
                <ul className="list-disc pl-5 space-y-1 text-gray-800">
                  {servicios.map((servicio, i) => (
                    <li key={i}>{servicio}</li>
                  ))}
                </ul>
              ) : (
                <span className="text-gray-500">—</span>
              )}
            </div>

            <div className="border rounded-xl p-5">
              <h4 className="font-semibold text-gray-900 mb-3">Reglas</h4>

              {reglas.length ? (
                <ul className="list-disc pl-5 space-y-1 text-gray-800">
                  {reglas.map((regla, i) => (
                    <li key={i}>{regla}</li>
                  ))}
                </ul>
              ) : (
                <span className="text-gray-500">—</span>
              )}
            </div>
          </div>

          <div className="border rounded-xl p-5">
            <h4 className="font-semibold text-gray-900 mb-3">Descripción</h4>
            <p className="text-gray-800 leading-relaxed">{descripcion}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
