import React, { useState } from 'react';
import { useGetEnviadasQuery, useGetRecibidasQuery, useGetHistorialQuery } from '../../store/solicitud/solicitudesApi';

const Badge = ({ children, tone='gray' }) => {
  const tones = {
    gray: 'bg-gray-100 text-gray-700',
    green: 'bg-green-100 text-green-700',
    red: 'bg-red-100 text-red-700',
    yellow: 'bg-yellow-100 text-yellow-700',
    purple: 'bg-purple-100 text-purple-700',
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>{children}</span>;
};

const Item = ({ s }) => {
  return (
    <div className="rounded-lg border border-gray-200 p-4 bg-white">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <div className="font-semibold text-gray-900 truncate">{s?.alojamiento?.titulo || 'Alojamiento'}</div>
          <div className="text-sm text-gray-600">
            {s?.mensaje || 'Solicitud sin mensaje'}
          </div>
          <div className="mt-1 text-xs text-gray-500">
            {s?.fechaSolicitud ? new Date(s.fechaSolicitud).toLocaleString() : ''}
          </div>
        </div>
        <div className="text-right space-y-1">
          <Badge tone={
            s?.estado === 'ACEPTADA' ? 'green' :
            s?.estado === 'RECHAZADA' ? 'red' :
            'yellow'
          }>
            {s?.estado || 'PENDIENTE'}
          </Badge>
          {s?.motivoRechazo && (
            <div className="text-xs text-red-600 max-w-[180px] truncate">
              {s.motivoRechazo}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const RequestsPanel = () => {
  const [tab, setTab] = useState('recibidas'); // 'recibidas' | 'enviadas' | 'historial'
  const [estado, setEstado] = useState(''); // '', 'PENDIENTE', 'ACEPTADA', 'RECHAZADA'

  const { data: recibidas } = useGetRecibidasQuery(undefined, { skip: tab !== 'recibidas' });
  const { data: enviadas } = useGetEnviadasQuery(undefined, { skip: tab !== 'enviadas' });
  const { data: historial } = useGetHistorialQuery({ tipo: tab === 'historial' ? 'recibidas' : undefined, estado: tab === 'historial' ? estado || undefined : undefined }, { skip: tab !== 'historial' });

  const current = tab === 'recibidas' ? recibidas : tab === 'enviadas' ? enviadas : historial;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          {['recibidas','enviadas','historial'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={[
                'px-4 py-2 rounded-lg text-sm font-semibold',
                tab === t ? 'bg-purple-100 text-purple-700' : 'text-gray-700 hover:bg-gray-100'
              ].join(' ')}
            >
              {t === 'recibidas' && '📥 Recibidas'}
              {t === 'enviadas' && '📤 Enviadas'}
              {t === 'historial' && '🕘 Historial'}
            </button>
          ))}
        </div>
        {tab === 'historial' && (
          <select
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            value={estado}
            onChange={(e)=>setEstado(e.target.value)}
          >
            <option value="">Todas</option>
            <option value="PENDIENTE">Pendientes</option>
            <option value="ACEPTADA">Aceptadas</option>
            <option value="RECHAZADA">Rechazadas</option>
          </select>
        )}
      </div>

      {!current?.length ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">📭</div>
          <div className="text-gray-800 font-semibold">Sin solicitudes</div>
          <div className="text-gray-600 text-sm">Cuando tengas movimiento lo verás aquí.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {current.map((s) => <Item key={s.id} s={s} />)}
        </div>
      )}
    </div>
  );
};

export default RequestsPanel;
