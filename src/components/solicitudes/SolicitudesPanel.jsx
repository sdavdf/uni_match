// src/components/solicitudes/SolicitudesPanel.jsx
import React, { useState, useMemo } from 'react';
import {
  useGetRecibidasQuery,
  useGetEnviadasQuery,
  useResponderSolicitudMutation,
  useCancelarSolicitudMutation,
} from '../../store/solicitud/solicitudesApi';

const ESTADOS = ['PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'CANCELADA'];

const Badge = ({ estado }) => {
  const map = {
    PENDIENTE: 'bg-yellow-100 text-yellow-800',
    ACEPTADA: 'bg-green-100 text-green-800',
    RECHAZADA: 'bg-red-100 text-red-800',
    CANCELADA: 'bg-gray-200 text-gray-700',
  };
  return (
    <span className={`px-2 py-1 rounded text-xs font-semibold ${map[estado] || 'bg-gray-100 text-gray-800'}`}>
      {estado}
    </span>
  );
};

const SolicitudRow = ({ s, modo, onResponder, onCancelar }) => {
  return (
    <div className="p-4 border rounded-xl bg-white flex items-start justify-between gap-3">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Badge estado={s.estado} />
          <span className="text-sm text-gray-500">
            {s.fechaSolicitud ? new Date(s.fechaSolicitud).toLocaleString() : '—'}
          </span>
        </div>
        {s.mensaje && <p className="text-gray-800">{s.mensaje}</p>}
        <div className="text-sm text-gray-600">
          {typeof s.ofertaPrecio === 'number' && (
            <span className="mr-4">
              Oferta: <strong>${s.ofertaPrecio.toFixed(2)}</strong>
            </span>
          )}
          {s.motivoRechazo && <span className="italic">Motivo: {s.motivoRechazo}</span>}
        </div>
      </div>

      {/* Acciones */}
      <div className="flex items-center gap-2">
        {modo === 'recibidas' && s.estado === 'PENDIENTE' && (
          <>
            <button
              onClick={() => onResponder(s.id, 'ACEPTADA')}
              className="px-3 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
            >
              Aceptar
            </button>
            <button
              onClick={() => {
                const motivo = prompt('Motivo de rechazo (opcional):') || '';
                onResponder(s.id, 'RECHAZADA', motivo);
              }}
              className="px-3 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
            >
              Rechazar
            </button>
          </>
        )}

        {modo === 'enviadas' && s.estado === 'PENDIENTE' && (
          <button
            onClick={() => onCancelar(s.id)}
            className="px-3 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300"
          >
            Cancelar
          </button>
        )}
      </div>
    </div>
  );
};

const SolicitudesPanel = () => {
  const [tab, setTab] = useState('recibidas'); // 'recibidas' | 'enviadas'
  const [estado, setEstado] = useState('TODAS');

  const {
    data: recibidas,
    isLoading: loadRec,
    refetch: refetchRec,
    error: errRec,
  } = useGetRecibidasQuery();

  const {
    data: enviadas,
    isLoading: loadEnv,
    refetch: refetchEnv,
    error: errEnv,
  } = useGetEnviadasQuery();

  const [responder] = useResponderSolicitudMutation();
  const [cancelar] = useCancelarSolicitudMutation();

  const lista = useMemo(() => {
    const src = tab === 'recibidas' ? recibidas : enviadas;
    if (!src) return [];
    if (estado === 'TODAS') return src;
    return src.filter((s) => s.estado === estado);
  }, [tab, estado, recibidas, enviadas]);

  const onResponder = async (id, newEstado, motivo) => {
    await responder({ solicitudId: id, estado: newEstado, motivo }).unwrap();
    refetchRec();
    refetchEnv();
  };

  const onCancelar = async (id) => {
    await cancelar(id).unwrap();
    refetchRec();
    refetchEnv();
  };

  const loading = tab === 'recibidas' ? loadRec : loadEnv;
  const error = tab === 'recibidas' ? errRec : errEnv;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2">
          <button
            className={`px-4 py-2 rounded-lg font-semibold ${
              tab === 'recibidas' ? 'bg-purple-100 text-purple-700' : 'text-gray-700 hover:bg-gray-100'
            }`}
            onClick={() => setTab('recibidas')}
          >
            📥 Recibidas
          </button>
          <button
            className={`px-4 py-2 rounded-lg font-semibold ${
              tab === 'enviadas' ? 'bg-purple-100 text-purple-700' : 'text-gray-700 hover:bg-gray-100'
            }`}
            onClick={() => setTab('enviadas')}
          >
            📤 Enviadas
          </button>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="TODAS">Todas</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              refetchRec();
              refetchEnv();
            }}
            className="px-3 py-2 border rounded-lg text-gray-700 hover:bg-gray-50"
          >
            ↻ Actualizar
          </button>
        </div>
      </div>

      {loading && <div className="py-10 text-center text-gray-600">Cargando solicitudes…</div>}

      {error && (
        <div className="py-10 text-center text-red-600">Error al cargar solicitudes</div>
      )}

      {!loading && !error && lista.length === 0 && (
        <div className="py-10 text-center text-gray-600">
          No hay solicitudes {tab === 'recibidas' ? 'recibidas' : 'enviadas'}{' '}
          {estado !== 'TODAS' ? `en estado ${estado}` : ''}.
        </div>
      )}

      <div className="space-y-3">
        {lista.map((s) => (
          <SolicitudRow
            key={s.id}
            s={s}
            modo={tab}
            onResponder={onResponder}
            onCancelar={onCancelar}
          />
        ))}
      </div>
    </div>
  );
};

export default SolicitudesPanel;
