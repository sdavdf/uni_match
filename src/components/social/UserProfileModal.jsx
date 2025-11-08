import React from 'react';
import {
  useGetPerfilUsuarioQuery,
  useGetSeguidoresQuery,
  useGetSiguiendoQuery,
} from '../../store/usuario/usuariosApi';
import FollowButton from './FollowButton';

const Row = ({ label, value }) =>
  value ? (
    <div className="flex justify-between">
      <span className="text-gray-600">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  ) : null;

const UserProfileModal = ({ user, onClose }) => {
  const userId = user?.id;

  const { data: perfilCompleto, isLoading } = useGetPerfilUsuarioQuery(userId, {
    skip: !userId,
  });
  const { data: seguidores } = useGetSeguidoresQuery(userId, { skip: !userId });
  const { data: siguiendo } = useGetSiguiendoQuery(userId, { skip: !userId });

  const u = perfilCompleto || user || {};
  const seguidoresCount = seguidores?.length ?? u.totalSeguidores ?? 0;
  const siguiendoCount = siguiendo?.length ?? u.totalSiguiendo ?? 0;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-2xl font-bold text-gray-800">
            {isLoading ? 'Cargando…' : `Perfil de ${u.nombre ?? 'Usuario'}`}
          </h2>
          <button
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
            onClick={onClose}
            aria-label="Cerrar"
            title="Cerrar"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {/* Header visual */}
          <div className="text-center mb-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-r from-purple-600 to-blue-500 text-white font-bold grid place-items-center text-3xl mx-auto mb-4 overflow-hidden">
              {/^https?:\/\//.test(u.fotoPerfil || '')
                ? <img src={u.fotoPerfil} alt="" className="w-full h-full object-cover" />
                : (u.fotoPerfil?.length === 1
                    ? u.fotoPerfil
                    : (u.nombre?.split(' ').map(s => s[0]).join('').slice(0,2).toUpperCase() || 'U'))}
            </div>

            <h1 className="text-2xl font-bold text-gray-800">{u.nombre || 'Usuario'}</h1>
            <p className="text-gray-600">
              {/* No tienes “universidad” en tu DTO; uso email/carrera/edad */}
              {u.edad ? `${u.edad} años` : ''} {u.email ? `• ${u.email}` : ''}
            </p>
            {(u.carrera || u.semestre) && (
              <p className="text-purple-600 font-semibold mt-1">
                {u.carrera || 'Estudiante'} {u.semestre ? `• Semestre ${u.semestre}` : ''}
              </p>
            )}

            {u.id && (
              <div className="mt-3">
                <FollowButton usuarioId={u.id} />
              </div>
            )}
          </div>

          {/* Bio */}
          {u.bio && (
            <div className="bg-gray-50 p-4 rounded-xl mb-6">
              <p className="text-gray-700 italic text-center">"{u.bio}"</p>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-purple-50 rounded-xl">
              <div className="text-xl font-bold text-purple-600">{seguidoresCount}</div>
              <div className="text-sm text-purple-800">Seguidores</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <div className="text-xl font-bold text-blue-600">{siguiendoCount}</div>
              <div className="text-sm text-blue-800">Siguiendo</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <div className="text-xl font-bold text-green-600">{u.compatibilidad ?? 85}%</div>
              <div className="text-sm text-green-800">Compatibilidad</div>
            </div>
          </div>

          {/* Info adicional */}
          <div className="space-y-4">
            <Row label="Género:" value={u.genero} />

            {Array.isArray(u.intereses) && u.intereses.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Intereses</h3>
                <div className="flex flex-wrap gap-2">
                  {u.intereses.map((interes, idx) => (
                    <span
                      key={`${interes}-${idx}`}
                      className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm"
                    >
                      {interes}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileModal;
