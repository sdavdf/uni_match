import React from "react";
import FollowButton from "./FollowButton";
import {
  useGetSeguidoresQuery,
  useGetSiguiendoQuery,
} from '../../store/usuario/usuariosApi';
import { Users, Gauge, User, Star } from "lucide-react";

const Pill = ({ children, icon: Icon }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 border border-blue-200">
    {Icon && <Icon size={12} />}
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
  } = user;

  const { data: seguidores } = useGetSeguidoresQuery(id, { skip: !id });
  const { data: siguiendo } = useGetSiguiendoQuery(id, { skip: !id });

  const seguidoresCount = seguidores?.length ?? totalSeguidores ?? 0;
  const siguiendoCount = siguiendo?.length ?? totalSiguiendo ?? 0;

  const initials =
    nombre
      ?.split(" ")
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <div className="bg-white rounded-2xl border border-blue-100 shadow-sm hover:shadow-md transition p-4 flex flex-col min-h-[230px]">
      {/* TOP */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-bold grid place-items-center text-base shadow">
            {fotoPerfil ? (
              <img
                src={fotoPerfil}
                alt={nombre}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              initials
            )}
          </div>

          <div>
            <button
              onClick={() => onUserClick?.(user)}
              className="flex items-center gap-1 text-base font-semibold text-gray-900 hover:text-blue-700"
            >
              <User size={16} />
              {nombre || "Usuario"}
            </button>

            {carrera && (
              <div className="text-xs text-gray-600">
                {carrera}
                {semestre && <span className="text-gray-400"> · Semestre {semestre}</span>}
              </div>
            )}
          </div>
        </div>

        {typeof compatibilidad === "number" && (
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-semibold shadow">
            <Gauge size={12} />
            {compatibilidad}%
          </div>
        )}
      </div>

      {/* INTERESES */}
      {Array.isArray(intereses) && intereses.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {intereses.slice(0, 3).map((i, index) => (
            <Pill key={index} icon={Star}>
              {i}
            </Pill>
          ))}
          {intereses.length > 3 && <Pill>+{intereses.length - 3}</Pill>}
        </div>
      )}

      <div className="mt-3 border-t border-blue-100"></div>

      {/* FOOTER */}
      <div className="mt-3 flex flex-col gap-2">
        <div className="text-xs text-gray-600 flex items-center gap-1">
          <Users size={12} className="text-blue-600" />
          <span className="font-semibold text-gray-900">{seguidoresCount}</span>{" "}
          seguidores ·{" "}
          <span className="font-semibold text-gray-900">{siguiendoCount}</span>{" "}
          siguiendo
        </div>

        <div className="flex gap-2">
          {id && <FollowButton usuarioId={id} className="flex-1" />}

          <button
            onClick={() => onUserClick?.(user)}
            className="flex-1 border border-blue-300 rounded-lg px-2.5 py-1.5 text-sm font-medium hover:bg-blue-50"
          >
            Ver perfil
          </button>
        </div>
      </div>
    </div>
  );
};


export default UserProfileCard;
