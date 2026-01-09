import React from "react";
import FollowButton from "./FollowButton";
import ContactMenu from "../common/ContactMenu";

const Pill = ({ children }) => (
  <span className="inline-flex items-center rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700 border border-purple-200">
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
    nombre
      ?.split(" ")
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <div className="group relative bg-white rounded-2xl border border-gray-100 shadow-md hover:shadow-xl transition p-6">
      
      {/* Badge de match */}
      {typeof compatibilidad === "number" && (
        <div
          className={`absolute top-4 right-4 rounded-full text-white text-xs font-semibold px-3 py-1 shadow-lg
      ${
        compatibilidad >= 80
          ? "bg-purple-600"
          : compatibilidad >= 60
          ? "bg-blue-500"
          : "bg-gray-500"
      }`}
        >
          {compatibilidad}% match
        </div>
      )}

      <div className="flex gap-5">
        
        {/* Avatar */}
        <div className="shrink-0">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-blue-500 text-white font-bold grid place-items-center text-lg shadow">
            {fotoPerfil || initials}
          </div>
        </div>

        {/* INFO */}
        <div className="flex-1 min-w-0">
          
          {/* Nombre */}
          <button
            onClick={() => onUserClick?.(user)}
            className="block text-lg font-bold text-gray-900 hover:text-purple-700 truncate"
          >
            {nombre || "Usuario"}
          </button>

          {/* carrera */}
          {carrera && (
            <div className="mt-1 text-sm text-gray-600">
              {carrera}
              {semestre && (
                <span className="text-gray-400"> · Semestre {semestre}</span>
              )}
            </div>
          )}

          {/* Intereses pills */}
          {Array.isArray(intereses) && intereses.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {intereses.slice(0, 4).map((i) => (
                <Pill key={i}>{i}</Pill>
              ))}
              {intereses.length > 4 && <Pill>+{intereses.length - 4}</Pill>}
            </div>
          )}

          {/* texto compatibilidad */}
          {typeof compatibilidad === "number" && (
            <p className="mt-2 text-xs text-gray-500">
              {compatibilidad >= 80 && "Alta compatibilidad general contigo"}
              {compatibilidad >= 60 &&
                compatibilidad < 80 &&
                "Comparten varios intereses en común"}
              {compatibilidad < 60 &&
                "Menor compatibilidad, pero puede funcionar"}
            </p>
          )}

          {/* FOOTER */}
          <div className="mt-5 flex items-center justify-between gap-4">
            
            {/* stats */}
            <div className="text-xs text-gray-600">
              <span className="font-semibold text-gray-900">
                {totalSeguidores ?? 0}
              </span>{" "}
              seguidores ·{" "}
              <span className="font-semibold text-gray-900">
                {totalSiguiendo ?? 0}
              </span>{" "}
              siguiendo
            </div>

            {/* acciones */}
            <div className="flex items-center gap-2">
              {id && <FollowButton usuarioId={id} compact />}
              <ContactMenu
                owner={{ nombre, email, telefono }}
                context={{ tipo: "usuario" }}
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
