import React, { useEffect, useState, useCallback } from "react";
import { useCrearSolicitudMutation } from "../../store/solicitud/solicitudesApi";
import {
  useEsFavoritoQuery,
  useAddFavoritoMutation,
  useRemoveFavoritoMutation,
} from "../../store/favorito/favoritosApi";
import {
  useLazyGetAlojamientoByIdQuery,
  useUpdateAlojamientoMutation,     
  useDeleteAlojamientoMutation,     
} from "../../store/alojamiento/alojamientoApi";
import AlojamientoDetailsModal from "./AlojamientoDetailsModal";

import {
  Bed,
  MapPin,
  Star,
  Heart,
  HeartOff,
  Eye,
  Home,
  Trash2,
  Pencil,
  Send,
} from "lucide-react";

const AlojamientoCard = ({ alojamiento, isOwner = false, onFavoritoChange }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [showSolicitar, setShowSolicitar] = useState(false);

  const [showEdit, setShowEdit] = useState(false);
  const [formEdit, setFormEdit] = useState({
    nombre: alojamiento.nombre,
    descripcion: alojamiento.descripcion,
    precio: alojamiento.precio,
    habitaciones: alojamiento.habitaciones,
  });

  const [updateAlojamiento] = useUpdateAlojamientoMutation();
  const [deleteAlojamiento] = useDeleteAlojamientoMutation();

  const [mensaje, setMensaje] = useState(
    "Hola, me interesa tu alojamiento. ¿Está disponible?"
  );
  const [oferta, setOferta] = useState("");

  const [crearSolicitud, { isLoading: sending }] =
    useCrearSolicitudMutation();

  const [triggerVisita] = useLazyGetAlojamientoByIdQuery();

  const portada = alojamiento.fotos?.[0]
    ? `http://localhost:8084/api/uploads/${alojamiento.fotos[0]}`
    : "https://i0.wp.com/www.homohominisacrares.net/wp-content/uploads/2019/01/habitaciones-para-estudiantes.jpg?resize=800%2C445&ssl=1";

  /* ================= FAVORITOS ================= */
  const { data: isFavServer, isFetching: favLoading } =
    useEsFavoritoQuery(alojamiento.id);

  const [addFavorito] = useAddFavoritoMutation();
  const [removeFavorito] = useRemoveFavoritoMutation();
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    if (typeof isFavServer === "boolean") {
      setIsFav(isFavServer);
    }
  }, [isFavServer]);

  const toggleFavorito = useCallback(async () => {
    if (favLoading) return;
    const next = !isFav;
    setIsFav(next);

    try {
      if (next) {
        await addFavorito(alojamiento.id).unwrap();
      } else {
        await removeFavorito(alojamiento.id).unwrap();
      }
      onFavoritoChange?.(alojamiento.id, next);
    } catch {
      setIsFav(!next);
      alert("No se pudo actualizar favoritos.");
    }
  }, [
    isFav,
    favLoading,
    addFavorito,
    removeFavorito,
    alojamiento.id,
    onFavoritoChange,
  ]);

  /* ================= SOLICITUD ================= */
  const handleSolicitar = async () => {
    try {
      triggerVisita(alojamiento.id);

      await crearSolicitud({
        alojamientoId: alojamiento.id,
        mensaje,
        ofertaPrecio: oferta ? Number(oferta) : null,
      }).unwrap();

      alert("Solicitud enviada");
      setShowSolicitar(false);
    } catch {
      alert("No se pudo enviar la solicitud.");
    }
  };

  /* =================  ELIMINAR ================= */
  const handleEliminar = async () => {
    const ok = window.confirm("¿Seguro que deseas eliminar este alojamiento?");
    if (!ok) return;

    try {
      await deleteAlojamiento(alojamiento.id).unwrap();
      alert("Alojamiento eliminado");
    } catch {
      alert("No se pudo eliminar el alojamiento.");
    }
  };

  /* =================  GUARDAR EDICIÓN ================= */
  const handleGuardarEdicion = async () => {
    try {
      await updateAlojamiento({
        id: alojamiento.id,
        data: formEdit,
      }).unwrap();

      alert("Alojamiento actualizado");
      setShowEdit(false);
    } catch {
      alert("No se pudo actualizar el alojamiento.");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
      {/* Imagen */}
      <div className="relative h-52">
        <img
          src={portada}
          alt={alojamiento.nombre}
          className="w-full h-full object-cover"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {isOwner && (
            <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
              <Home size={14} /> Tu publicación
            </span>
          )}

          {alojamiento.distancia && (
            <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
              {alojamiento.distancia} km
            </span>
          )}
        </div>

        {/* Favorito */}
        {!isOwner && (
          <button
            type="button"
            onClick={toggleFavorito}
            disabled={favLoading}
            className="absolute top-3 right-3 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition"
          >
            {isFav ? (
              <Heart className="text-red-500" />
            ) : (
              <HeartOff className="text-gray-400" />
            )}
          </button>
        )}
      </div>

      {/* Contenido */}
      <div className="p-4">
        <div className="flex items-baseline gap-1 mb-2">
          <span className="text-2xl font-bold text-gray-800">
            ${alojamiento.precio}
          </span>
          <span className="text-sm text-gray-500">/mes</span>
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-1">
          {alojamiento.nombre}
        </h3>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {alojamiento.descripcion}
        </p>

        <div className="flex gap-4 mb-4 pb-3 border-b">
          <div className="flex items-center gap-1 text-gray-600 text-sm">
            <Bed size={16} /> {alojamiento.habitaciones} hab.
          </div>
          <div className="flex items-center gap-1 text-gray-600 text-sm">
            <Star size={16} /> {alojamiento.calificacion || "Nuevo"}
          </div>
        </div>

        <div className="flex items-center gap-2 text-gray-600 text-sm mb-4">
          <MapPin size={16} />
          <span className="line-clamp-1">{alojamiento.direccion}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 pb-4">
        {isOwner ? (
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <button
                onClick={() => setShowEdit(true)}
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg flex items-center gap-1"
              >
                <Pencil size={16} /> Editar
              </button>
              <button
                onClick={handleEliminar}
                className="px-4 py-2 bg-red-100 text-red-600 rounded-lg flex items-center gap-1"
              >
                <Trash2 size={16} /> Eliminar
              </button>
            </div>
            <div className="text-sm text-gray-500 flex items-center gap-1">
              <Eye size={16} /> {alojamiento.visitas || 0}
            </div>
          </div>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => setShowSolicitar(true)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg flex items-center justify-center gap-1"
            >
              <Send size={16} /> Solicitar
            </button>
            <button
              onClick={() => setShowDetails(true)}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50"
            >
              Contacto
            </button>
          </div>
        )}
      </div>

      {/* Detalles */}
      {showDetails && (
        <AlojamientoDetailsModal
          open={showDetails}
          onClose={() => setShowDetails(false)}
          alojamiento={alojamiento}
          alojamientoId={alojamiento.id}
        />
      )}

      {/* Modal Solicitud */}
      {showSolicitar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
            <h3 className="text-xl font-semibold mb-4">Enviar solicitud</h3>

            <textarea
              rows={3}
              className="w-full border rounded-xl px-3 py-2 mb-3"
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
            />

            <input
              type="number"
              placeholder="Oferta opcional"
              className="w-full border rounded-xl px-3 py-2 mb-4"
              value={oferta}
              onChange={(e) => setOferta(e.target.value)}
            />

            <div className="flex gap-2">
              <button
                onClick={() => setShowSolicitar(false)}
                className="flex-1 border rounded-xl py-2"
              >
                Cancelar
              </button>

              <button
                onClick={handleSolicitar}
                disabled={sending}
                className="flex-1 bg-blue-600 text-white rounded-xl py-2 disabled:opacity-60"
              >
                {sending ? "Enviando..." : "Enviar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showEdit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
            <h3 className="text-xl font-semibold mb-4">Editar alojamiento</h3>

            <input
              className="w-full border rounded-xl px-3 py-2 mb-3"
              value={formEdit.nombre}
              onChange={(e) =>
                setFormEdit({ ...formEdit, nombre: e.target.value })
              }
              placeholder="Nombre"
            />

            <textarea
              className="w-full border rounded-xl px-3 py-2 mb-3"
              value={formEdit.descripcion}
              onChange={(e) =>
                setFormEdit({ ...formEdit, descripcion: e.target.value })
              }
              placeholder="Descripción"
            />

            <input
              type="number"
              className="w-full border rounded-xl px-3 py-2 mb-3"
              value={formEdit.precio}
              onChange={(e) =>
                setFormEdit({ ...formEdit, precio: e.target.value })
              }
              placeholder="Precio"
            />

            <input
              type="number"
              className="w-full border rounded-xl px-3 py-2 mb-4"
              value={formEdit.habitaciones}
              onChange={(e) =>
                setFormEdit({ ...formEdit, habitaciones: e.target.value })
              }
              placeholder="Habitaciones"
            />

            <div className="flex gap-2">
              <button
                onClick={() => setShowEdit(false)}
                className="flex-1 border rounded-xl py-2"
              >
                Cancelar
              </button>

              <button
                onClick={handleGuardarEdicion}
                className="flex-1 bg-blue-600 text-white rounded-xl py-2"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlojamientoCard;
