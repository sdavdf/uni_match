import React from 'react';
import FollowButton from './FollowButton';

const Pill = ({ children }) => (
  <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
    {children}
  </span>
);

const initialsOf = (name) =>
  (name?.trim()?.split(/\s+/).map(s => s[0]).join('').slice(0, 2).toUpperCase()) || 'U';

const CompatibilityRing = ({ value = 0 }) => {
  const clamped = Math.max(0, Math.min(100, value));
  // ring “visual” con gradiente
  return (
    <div className="flex flex-col items-end">
      <div className="text-xs text-gray-500">Compatibilidad</div>
      <div
        className="relative w-12 h-12 rounded-full grid place-items-center"
        aria-label={`Compatibilidad ${clamped}%`}
        title={`Compatibilidad ${clamped}%`}
      >
        <div className="absolute inset-0 rounded-full bg-gray-100" />
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `conic-gradient(#7c3aed ${clamped * 3.6}deg, #e5e7eb 0deg)`,
          }}
        />
        <div className="relative w-9 h-9 rounded-full bg-white grid place-items-center text-xs font-bold text-purple-700">
          {clamped}%
        </div>
      </div>
    </div>
  );
};

const UserProfileCard = ({ user, onUserClick }) => {
  const {
    id,
    nombre,
    carrera,
    semestre,
    compatibilidad,
    intereses,
    fotoPerfil,       // URL o emoji opcional
    totalSeguidores,
    totalSiguiendo,
    verificado,       // opcional: boolean
  } = user || {};

  const initials = initialsOf(nombre);

  // Normalizar intereses a array de strings
  const interestList = Array.isArray(intereses)
    ? intereses
    : (typeof intereses === 'string' && intereses.length
        ? intereses.split(',').map(s => s.trim()).filter(Boolean)
        : []);

  return (
    <article
      className="group bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:shadow-md hover:border-purple-200 transition"
      role="region"
      aria-label={`Perfil de ${nombre || 'usuario'}`}
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="relative">
          <div
            className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-blue-500 text-white font-bold grid place-items-center text-sm overflow-hidden"
            aria-hidden
          >
            {/* Si fotoPerfil parece URL, úsala; si es emoji simple, muéstralo; si no, initials */}
            {/^https?:\/\//.test(fotoPerfil || '')
              ? <img src={fotoPerfil} alt="" className="w-full h-full object-cover" />
              : (fotoPerfil?.length === 1 ? fotoPerfil : initials)}
          </div>

          {verificado && (
            <span
              className="absolute -bottom-1 -right-1 w-5 h-5 grid place-items-center rounded-full bg-green-500 text-white text-[10px] ring-2 ring-white"
              title="Cuenta verificada"
              aria-label="Cuenta verificada"
            >
              ✓
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <button
                onClick={() => onUserClick?.(user)}
                className="text-base font-semibold text-gray-900 hover:text-purple-700 truncate"
                title="Ver perfil"
              >
                {nombre || 'Usuario'}
              </button>
              {(carrera || semestre) && (
                <div className="text-sm text-gray-600 truncate">
                  {carrera || 'Estudiante'}{semestre ? ` • Semestre ${semestre}` : ''}
                </div>
              )}
              <div className="mt-1 text-xs text-gray-500">
                <span className="font-semibold text-gray-800">{totalSeguidores ?? 0}</span> seguidores ·{' '}
                <span className="font-semibold text-gray-800">{totalSiguiendo ?? 0}</span> siguiendo
              </div>
            </div>

            {typeof compatibilidad === 'number' && (
              <CompatibilityRing value={compatibilidad} />
            )}
          </div>

          {/* Intereses */}
          {interestList.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {interestList.slice(0, 4).map((i) => (
                <Pill key={i}>{i}</Pill>
              ))}
              {interestList.length > 4 && (
                <Pill>+{interestList.length - 4}</Pill>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="mt-4 flex items-center justify-between">
            <button
              onClick={() => onUserClick?.(user)}
              className="text-purple-600 hover:text-purple-700 text-sm font-semibold"
              title="Abrir perfil"
            >
              Ver perfil →
            </button>
            {id && <FollowButton usuarioId={id} compact />}
          </div>
        </div>
      </div>
    </article>
  );
};

export default UserProfileCard;
