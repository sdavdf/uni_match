// src/components/alojamiento/AlojamientoCard.jsx
import React, { useEffect, useState, useCallback } from "react";
import { useCrearSolicitudMutation } from "../../store/solicitud/solicitudesApi";
import {
  useEsFavoritoQuery,
  useAddFavoritoMutation,
  useRemoveFavoritoMutation,
} from "../../store/favorito/favoritosApi";
// import ContactMenu from "../common/ContactMenu"; // si lo usas

const AlojamientoCard = ({ alojamiento, isOwner = false, onFavoritoChange }) => {
  // ---- Estado UI existente ----
  const [showContact, setShowContact] = useState(false);
  const [showSolicitar, setShowSolicitar] = useState(false);
  const [mensaje, setMensaje] = useState("Hola, me interesa tu alojamiento. ¿Está disponible?");
  const [oferta, setOferta] = useState("");

  const [crearSolicitud, { isLoading: sending }] = useCrearSolicitudMutation();

  // ---- Favoritos (estado real + optimista) ----
  const { data: isFavServer, isFetching: favLoading } = useEsFavoritoQuery(alojamiento.id);
  const [addFavorito] = useAddFavoritoMutation();
  const [removeFavorito] = useRemoveFavoritoMutation();

  const [isFav, setIsFav] = useState(false);

  // Sincroniza el estado local con el servidor cuando llega la respuesta
  useEffect(() => {
    if (typeof isFavServer === "boolean") setIsFav(isFavServer);
  }, [isFavServer]);

  const toggleFavorito = useCallback(async () => {
    if (favLoading) return; // evita toques mientras carga
    const next = !isFav;
    setIsFav(next); // optimista

    try {
      if (next) {
        await addFavorito(alojamiento.id).unwrap();
      } else {
        await removeFavorito(alojamiento.id).unwrap();
      }
      onFavoritoChange?.(alojamiento.id, next);
    } catch (e) {
      // revertir si falla
      setIsFav(!next);
      console.error("Favorito error:", e);
      alert(e?.data?.message || e?.data?.error || "No se pudo actualizar favoritos.");
    }
  }, [isFav, favLoading, addFavorito, removeFavorito, alojamiento.id, onFavoritoChange]);

  // ---- Solicitudes ----
  const handleSolicitar = async () => {
    try {
      await crearSolicitud({
        alojamientoId: alojamiento.id,
        mensaje,
        ofertaPrecio: oferta ? Number(oferta) : null,
      }).unwrap();
      alert("Solicitud enviada ✅");
      setShowSolicitar(false);
    } catch (e) {
      console.error(e);
      alert(e?.data?.message || e?.data?.error || "No se pudo enviar la solicitud.");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      {/* Header con imagen */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={alojamiento.fotos?.[0] || "/default-housing.jpg"}
          alt={alojamiento.nombre}
          className="w-full h-full object-cover"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col space-y-2">
          {isOwner && (
            <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">Tu publicación</span>
          )}
          <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
            {alojamiento.tipoAlojamientoPreferido || "Alojamiento"}
          </span>
          {alojamiento.distancia && (
            <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
              {alojamiento.distancia}km
            </span>
          )}
        </div>

        {/* Botón Favorito */}
        {!isOwner && (
          <button
            type="button"
            aria-label={isFav ? "Quitar de favoritos" : "Agregar a favoritos"}
            className={`absolute top-3 right-3 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110
              ${isFav ? "text-red-500" : "text-gray-400"}`}
            onClick={toggleFavorito}
            disabled={favLoading}
            title={isFav ? "Quitar de favoritos" : "Agregar a favoritos"}
          >
            {isFav ? "❤️" : "🤍"}
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-baseline space-x-1 mb-2">
          <span className="text-2xl font-bold text-gray-800">${alojamiento.precio}</span>
          <span className="text-gray-600 text-sm">/mes</span>
        </div>

        <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-1">{alojamiento.nombre}</h3>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{alojamiento.descripcion}</p>

        <div className="flex space-x-4 mb-4 pb-4 border-b border-gray-200">
          <div className="flex items-center space-x-1 text-gray-600 text-sm">
            <span>🛏️</span>
            <span>{alojamiento.habitaciones} hab.</span>
          </div>
          <div className="flex items-center space-x-1 text-gray-600 text-sm">
            <span>⭐</span>
            <span>{alojamiento.calificacion || "Nuevo"}</span>
          </div>
        </div>

        <div className="flex items-center space-x-2 mb-4 text-gray-600 text-sm">
          <span>📍</span>
          <span className="line-clamp-1">{alojamiento.direccion}</span>
        </div>

        {!isOwner && alojamiento.propietario && (
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg mb-4">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
              {alojamiento.propietario.nombre?.charAt(0)?.toUpperCase()}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-gray-800">{alojamiento.propietario.nombre}</span>
              <span className="text-xs text-gray-600">⭐ 4.8</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 pb-4">
        {isOwner ? (
          <div className="flex justify-between items-center">
            <div className="flex space-x-2">
              <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors text-sm">
                Editar
              </button>
              <button className="px-4 py-2 bg-red-100 text-red-600 rounded-lg font-semibold hover:bg-red-200 transition-colors text-sm">
                Eliminar
              </button>
            </div>
            <div className="text-gray-500 text-sm flex items-center space-x-1">
              <span>👁️</span>
              <span>{alojamiento.vistas || 0}</span>
            </div>
          </div>
        ) : (
          <div className="flex space-x-2">
            <button
              className="flex-1 bg-gradient-to-r from-purple-600 to-blue-500 text-white py-2 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-600 transition-all duration-300 text-center"
              onClick={() => setShowSolicitar(true)}
            >
              Solicitar
            </button>
            <button
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              onClick={() => setShowContact(true)}
            >
              Contacto
            </button>
          </div>
        )}
      </div>

      {/* Contact Modal */}
      {showContact && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Contactar a {alojamiento.propietario?.nombre}
            </h3>
            <div className="space-y-3 mb-6">
              <p className="text-gray-600">
                <span className="font-semibold">Email:</span> {alojamiento.propietario?.email}
              </p>
              <p className="text-gray-600">
                <span className="font-semibold">Teléfono:</span> {alojamiento.propietario?.telefono}
              </p>
            </div>
            <button
              className="w-full bg-gradient-to-r from-purple-600 to-blue-500 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-600 transition-all duration-300"
              onClick={() => setShowContact(false)}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Solicitar Modal */}
      {showSolicitar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Solicitar alojamiento</h3>

            <div className="space-y-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mensaje</label>
                <textarea
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Oferta (opcional)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Ej. 200.00"
                  value={oferta}
                  onChange={(e) => setOferta(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowSolicitar(false)}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleSolicitar}
                disabled={sending}
                className="flex-1 px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-70"
              >
                {sending ? "Enviando…" : "Enviar solicitud"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlojamientoCard;
