// src/components/solicitudes/SolicitudModal.jsx
import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { solicitudesApi, useCrearSolicitudMutation } from '../../store/solicitud/solicitudesApi';

const SolicitudModal = ({ alojamientoId, onClose, onCreated }) => {
  const dispatch = useDispatch();
  const [crearSolicitud, { isLoading }] = useCrearSolicitudMutation();

  const [mensaje, setMensaje] = useState(
    'Hola, me interesa tu alojamiento. ¿Está disponible para el próximo mes?'
  );
  const [ofertaPrecio, setOfertaPrecio] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await crearSolicitud({
        alojamientoId,
        mensaje,
        ofertaPrecio: ofertaPrecio ? Number(ofertaPrecio) : null,
      }).unwrap();

      // ✅ actualizar listados
      dispatch(solicitudesApi.util.invalidateTags(['Solicitudes']));

      // callback al padre para cambiar de pestaña y/o refetch
      onCreated?.();

      onClose();
    } catch (err) {
      console.error('Error creando solicitud:', err);
      alert(err?.data?.message || 'No se pudo enviar la solicitud');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Enviar solicitud</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-gray-700 mb-1 block">Mensaje</label>
            <textarea
              className="w-full border rounded-lg px-3 py-2"
              rows={4}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm text-gray-700 mb-1 block">
              Oferta de precio (opcional)
            </label>
            <input
              type="number"
              className="w-full border rounded-lg px-3 py-2"
              placeholder="150.00"
              value={ofertaPrecio}
              onChange={(e) => setOfertaPrecio(e.target.value)}
            />
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              className="px-4 py-2 rounded-lg border"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-white bg-gradient-to-r from-purple-600 to-blue-500 disabled:opacity-70"
              disabled={isLoading}
            >
              {isLoading ? 'Enviando…' : 'Enviar solicitud'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SolicitudModal;
