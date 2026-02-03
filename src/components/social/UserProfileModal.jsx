import React, { useMemo } from 'react';
import {
  useGetPerfilUsuarioQuery,
  useGetSeguidoresQuery,
  useGetSiguiendoQuery,
} from '../../store/usuario/usuariosApi';
import FollowButton from './FollowButton';
import {
  X,
  User,
  Mail,
  Phone,
  Users,
  Sparkles,
  Gauge,
  School,
  Heart
} from 'lucide-react';

// =========================
// NUEVO: razones compatibilidad
// =========================
function buildCompatMessages(a, b) {
  if (!a || !b) return [];

  const msgs = [];

  if (a.personalidad === b.personalidad)
    msgs.push("Comparten una personalidad similar");

  if (a.nivelLimpieza === b.nivelLimpieza)
    msgs.push("Coinciden en hábitos de limpieza");

  if (a.horarioEstudio === b.horarioEstudio)
    msgs.push("Tienen horarios de estudio compatibles");

  if (a.fumador === b.fumador)
    msgs.push("Tienen la misma preferencia respecto al cigarrillo");

  if (a.mascotasPermitidas === b.mascotasPermitidas)
    msgs.push("Tienen opiniones similares sobre convivir con mascotas");

  if (a.fiestas === b.fiestas)
    msgs.push("Comparten hábitos respecto a fiestas y ruido");

  return msgs;
}

const Row = ({ label, value, icon: Icon }) =>
  value ? (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-gray-600">
        {Icon && <Icon size={16} className="text-purple-500" />}
        <span>{label}</span>
      </div>
      <span className="font-semibold">{value}</span>
    </div>
  ) : null;

const getInitials = (name = '') => {
  const parts = name.trim().split(' ').filter(Boolean);
  return parts.slice(0, 2).map(p => p[0]).join('').toUpperCase() || 'U';
};

const UserProfileModal = ({ user = {}, onClose }) => {

  // 🔹 Usuario logueado (stalyn)
  // 👉 aquí luego puedes reemplazarlo por auth real
  const usuarioActual = {
    nombre: "Stalyn",
    personalidad: user?.personalidadActual,
    nivelLimpieza: user?.nivelLimpiezaActual,
    horarioEstudio: user?.horarioEstudioActual,
    fumador: user?.fumadorActual,
    mascotasPermitidas: user?.mascotasPermitidasActual,
    fiestas: user?.fiestasActual
  };

  const userId = user.id;

  const { data: perfil, isLoading } = useGetPerfilUsuarioQuery(userId, { skip: !userId });
  const { data: seguidores } = useGetSeguidoresQuery(userId, { skip: !userId });
  const { data: siguiendo } = useGetSiguiendoQuery(userId, { skip: !userId });

  const u = useMemo(() => ({ ...user, ...perfil }), [user, perfil]);

  const seguidoresCount = seguidores?.length ?? u.totalSeguidores ?? 0;
  const siguiendoCount = siguiendo?.length ?? u.totalSiguiendo ?? 0;

  const avatarIsImage = /^https?:\/\//.test(u?.fotoPerfil || '');

  //  aquí se calculan las razones reales
  const compatMessages = buildCompatMessages(usuarioActual, u);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">

        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <User size={20} className="text-purple-600" />
            {isLoading ? 'Cargando…' : `Perfil de ${u?.nombre || 'Usuario'}`}
          </h2>

          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 rounded-full hover:bg-gray-100 text-gray-600"
          >
            <X size={22} />
          </button>
        </div>

        <div className="p-6">

          <div className="text-center mb-6">
            <div className="w-24 h-24 rounded-full bg-gray-200 text-gray-800 font-bold grid place-items-center text-3xl mx-auto mb-4 overflow-hidden shadow">
              {avatarIsImage ? (
                <img src={u.fotoPerfil} className="w-full h-full object-cover" />
              ) : (
                getInitials(u?.nombre)
              )}
            </div>

            <h1 className="text-2xl font-bold text-gray-800">{u?.nombre || 'Usuario'}</h1>

            <p className="mt-2 text-sm text-gray-600 flex flex-col items-center gap-1">
              {u?.email && (
                <span className="flex items-center gap-1">
                  <Mail size={16} /> {u.email}
                </span>
              )}
              {u?.telefono && (
                <span className="flex items-center gap-1">
                  <Phone size={16} /> {u.telefono}
                </span>
              )}
            </p>

            {u?.id && (
              <div className="mt-3">
                <FollowButton usuarioId={u.id} />
              </div>
            )}
          </div>

          {u?.bio && (
            <div className="bg-gray-50 p-4 rounded-xl mb-6">
              <p className="text-gray-700 italic text-center">"{u.bio}"</p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4 mb-6">

            <div className="text-center p-4 bg-purple-50 rounded-xl">
              <Users size={20} className="mx-auto mb-1 text-purple-600" />
              <div className="text-xl font-bold text-purple-600">{seguidoresCount}</div>
              <div className="text-sm text-purple-800">Seguidores</div>
            </div>

            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <User size={20} className="mx-auto mb-1 text-blue-600" />
              <div className="text-xl font-bold text-blue-600">{siguiendoCount}</div>
              <div className="text-sm text-blue-800">Siguiendo</div>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-xl">
              <Gauge size={20} className="mx-auto mb-1 text-green-600" />
              <div className="text-xl font-bold text-green-600">{u?.compatibilidad ?? 85}%</div>
              <div className="text-sm text-green-800">Compatibilidad</div>
            </div>
          </div>

          {/* 💚 razones de compatibilidad */}
          {compatMessages.length > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
              <p className="font-semibold text-green-800 mb-2">
                🤝 Son compatibles porque:
              </p>

              <ul className="list-disc pl-5 text-green-700 text-sm space-y-1">
                {compatMessages.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-4">
            <Row label="Género" value={u?.genero} icon={User} />
            <Row label="Carrera" value={u?.carrera} icon={School} />
            <Row label="Semestre" value={u?.semestre} icon={Sparkles} />

            {Array.isArray(u?.intereses) && u.intereses.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <Heart className="text-red-500" size={18} />
                  Intereses
                </h3>

                <div className="flex flex-wrap gap-2">
                  {u.intereses.map((interes, i) => (
                    <span key={`${interes}-${i}`} className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm">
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
