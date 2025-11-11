import React from 'react';
import FollowButton from './FollowButton';
import ContactMenu from '../common/ContactMenu'; // ⬅️ nuevo

const Pill = ({ children }) => (
  <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
    {children}
  </span>
);

const UserProfileCard = ({ user, onUserClick }) => {
  const {
    id,
    nombre,
    carrera,
    semestre,
    compatibilidad,
    intereses,
    fotoPerfil,
    totalSeguidores,
    totalSiguiendo,
    email,
    telefono,
  } = user;

  const initials =
    nombre?.split(' ').map(s => s[0]).join('').slice(0,2).toUpperCase() || 'U';

  return (
    <div className="group bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:shadow-md transition">
      <div className="flex items-start gap-4">
        <div
          className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-blue-500 text-white font-bold grid place-items-center text-sm"
          aria-hidden
        >
          {fotoPerfil || initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div>
              <button
                onClick={() => onUserClick?.(user)}
                className="text-base font-semibold text-gray-900 hover:text-purple-700"
                title="Ver perfil"
              >
                {nombre || 'Usuario'}
              </button>
              {carrera && (
                <div className="text-sm text-gray-600">
                  {carrera}{semestre ? ` • Semestre ${semestre}` : ''}
                </div>
              )}
            </div>
            {typeof compatibilidad === 'number' && (
              <div className="text-right">
                <div className="text-xs text-gray-500">Compatibilidad</div>
                <div className="text-lg font-bold text-purple-600">{compatibilidad}%</div>
              </div>
            )}
          </div>

          {Array.isArray(intereses) && intereses.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {intereses.slice(0, 4).map((i) => <Pill key={i}>{i}</Pill>)}
              {intereses.length > 4 && <Pill>+{intereses.length - 4}</Pill>}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="text-xs text-gray-600">
              <span className="font-semibold text-gray-800">{totalSeguidores ?? 0}</span> seguidores ·{' '}
              <span className="font-semibold text-gray-800">{totalSiguiendo ?? 0}</span> siguiendo
            </div>
            <div className="flex items-center gap-2">
              {id && <FollowButton usuarioId={id} compact />}
              <ContactMenu
                owner={{ nombre, email, telefono }}
                context={{ tipo: "usuario" }}
                // en compatibilidad no tiene sentido "solicitud" de alojamiento, así que no pasamos onSolicitar
                size="sm"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileCard;
