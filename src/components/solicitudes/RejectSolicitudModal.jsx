import React, { useEffect, useState } from "react";

const Backdrop = ({ children, onClose }) => (
  <div
    className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
    onClick={onClose}
    role="presentation"
  >
    <div
      className="bg-white rounded-xl w-full max-w-md shadow-xl"
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
    >
      {children}
    </div>
  </div>
);

export default function RejectSolicitudModal({
  open,
  onClose,
  onConfirm, // (motivo: string) => void
  loading = false,
}) {
  const [motivo, setMotivo] = useState("");

  useEffect(() => {
    if (open) setMotivo("");
  }, [open]);

  if (!open) return null;

  const canSend = motivo.trim().length >= 3;

  return (
    <Backdrop onClose={onClose}>
      <div className="p-6">
        <h3 className="text-xl font-semibold text-gray-900">
          Rechazar solicitud
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          Indica brevemente el motivo del rechazo. Este mensaje será visible
          para la otra persona.
        </p>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Motivo del rechazo
          </label>
          <textarea
            rows={4}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="Ej. Ya no está disponible; Preferimos estancias de mínimo 6 meses; etc."
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
          />
          <div className="mt-1 text-xs text-gray-500">
            {motivo.trim().length}/300
          </div>
        </div>

        <div className="mt-6 flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            onClick={() => onConfirm(motivo.trim())}
            disabled={!canSend || loading}
            className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-60"
          >
            {loading ? "Enviando…" : "Rechazar"}
          </button>
        </div>
      </div>
    </Backdrop>
  );
}
