// src/components/solicitudes/SolicitudDetailsModal.jsx
import React, { useMemo, useState } from "react";
import { useGetSolicitudDetallesQuery } from "../../store/solicitud/solicitudesApi";
import { useGetAlojamientoByIdQuery } from "../../store/alojamiento/alojamientoApi";
import AlojamientoDetailsModal from "../alojamiento/AlojamientoDetailsModal";

const pick = (...vals) => vals.find(v => v !== undefined && v !== null && v !== "");

const Row = ({ label, children }) => (
  <div className="flex items-start justify-between py-1">
    <span className="text-gray-600">{label}</span>
    <span className="text-gray-800 font-medium">{children ?? "—"}</span>
  </div>
);

/**
 * Props admitidas:
 * - open: boolean
 * - onClose: () => void
 * - solicitud: objeto con al menos { id }  (opcional)
 * - solicitudId: number (opcional)
 */
export default function SolicitudDetailsModal({ open, onClose, solicitud, solicitudId: solicitudIdProp }) {
  const [showAlo, setShowAlo] = useState(false);

  // 1) Calcular IDs de forma estable (hooks SIEMPRE arriba)
  const solicitudId = useMemo(
    () => pick(solicitud?.id, solicitudIdProp),
    [solicitud?.id, solicitudIdProp]
  );
  const aloIdFromProp = useMemo(
    () => pick(solicitud?.alojamiento?.id, solicitud?.alojamientoId),
    [solicitud?.alojamiento?.id, solicitud?.alojamientoId]
  );

  // 2) Hook: detalles de solicitud (no condicional, uso skip)
  const {
    data: det,
    isFetching: loadingDet,
    isError: errorDet,
    error: detErr,
  } = useGetSolicitudDetallesQuery(solicitudId, { skip: !solicitudId });

  // 3) Resolver alojamientoId a partir de detalles o prop
  const alojamientoId = det?.alojamientoId ?? aloIdFromProp;

  // 4) Hook: alojamiento por id (no condicional, uso skip)
  // Nota: solo lo consultamos cuando el usuario abre la ficha (showAlo)
  const { data: aloFull } = useGetAlojamientoByIdQuery(alojamientoId, {
    skip: !alojamientoId || !showAlo,
  });

  // 5) A PARTIR DE AQUÍ puedes cortar render si el modal no está abierto
  if (!open) return null;

  // --- Mapeos de campos desde 'det' (endpoint /solicitudes/{id}/detalles) ---
  const estado        = det?.estado ?? "—";
  const fecha         = det?.fechaSolicitud ? new Date(det.fechaSolicitud).toLocaleString() : "—";
  const respuesta     = det?.fechaRespuesta ? new Date(det.fechaRespuesta).toLocaleString() : "—";
  const oferta        = typeof det?.ofertaPrecio === "number" ? `$${det.ofertaPrecio}` : "—";
  const mensaje       = det?.mensaje ?? "";

  // Solicitante
  const sNombre       = det?.solicitanteNombre ?? "—";
  const sEmail        = det?.solicitanteEmail ?? "—";
  const sTel          = det?.solicitanteTelefono ?? "—";

  // Propietario (mismo formato/lógica que en AlojamientoDetailsModal)
  const ownerNombre   = det?.publicadorNombre ?? "—";
  const ownerEmail    = det?.publicadorEmail ?? "—";
  const ownerTelefono = det?.publicadorTelefono ?? "—";

  // Alojamiento (resumen en tarjeta)
  const aloTitulo     = det?.alojamientoNombre || (alojamientoId ? `Alojamiento #${alojamientoId}` : "Alojamiento");

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center p-4 overflow-y-auto">
        <div className="bg-white w-full max-w-4xl rounded-2xl shadow-lg">
          {/* Header */}
          <div className="px-6 py-4 border-b flex items-center justify-between">
            <h3 className="text-xl font-semibold text-gray-900">
              Detalles de la solicitud #{solicitudId ?? det?.id ?? "—"}
            </h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-6">
            {loadingDet && <div className="text-gray-600">Cargando detalles…</div>}
            {errorDet && (
              <div className="text-red-600">
                No se pudieron cargar los detalles. {detErr?.data?.message || detErr?.error || ""}
              </div>
            )}

            {det && (
              <>
                {/* Solicitante / Propietario */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border rounded-xl p-5">
                    <h4 className="font-semibold text-gray-900 mb-3">Solicitante</h4>
                    <Row label="Nombre:">{sNombre}</Row>
                    <Row label="Email:">{sEmail}</Row>
                    <Row label="Teléfono:">{sTel}</Row>
                  </div>

                  <div className="border rounded-xl p-5">
                    <h4 className="font-semibold text-gray-900 mb-3">Propietario</h4>
                    <Row label="Nombre:">{ownerNombre}</Row>
                    <Row label="Email:">{ownerEmail}</Row>
                    <Row label="Teléfono:">{ownerTelefono}</Row>
                  </div>
                </div>

                {/* Información de la solicitud */}
                <div className="border rounded-xl p-5">
                  <h4 className="font-semibold text-gray-900 mb-3">Información</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Row label="Estado:">{estado}</Row>
                    <Row label="Oferta:">{oferta}</Row>
                    <Row label="Fecha:">{fecha}</Row>
                    <Row label="Respuesta:">{respuesta}</Row>
                  </div>
                  {mensaje && (
                    <div className="mt-3">
                      <div className="text-gray-600 mb-1">Mensaje:</div>
                      <div className="text-gray-900">{mensaje}</div>
                    </div>
                  )}
                  {det?.motivoRechazo && (
                    <div className="mt-2 text-sm text-red-700">
                      Motivo del rechazo: {det.motivoRechazo}
                    </div>
                  )}
                </div>

                {/* Alojamiento + Ficha completa */}
                <div className="border rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-gray-600 text-sm">Alojamiento</div>
                      <div className="text-lg font-semibold text-gray-900">{aloTitulo}</div>
                    </div>
                    <button
                      onClick={() => setShowAlo(true)}
                      disabled={!alojamientoId}
                      className="px-4 py-2 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700 disabled:opacity-50"
                    >
                      Ver ficha completa
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Alojamiento (se monta siempre en el mismo nivel, el hook ya está arriba) */}
      {showAlo && alojamientoId && (
        <AlojamientoDetailsModal
          open={showAlo}
          onClose={() => setShowAlo(false)}
          alojamiento={aloFull}
          alojamientoId={alojamientoId}
        />
      )}
    </>
  );
}
