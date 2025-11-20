// src/pages/ProveedorDashboardPage.jsx
import React, { useState, useMemo } from "react";
import { useAuth } from "../hooks/useAuth";

import { useGetMiPerfilQuery } from "../store/usuario/usuariosApi";
import {
  useGetMisPublicacionesQuery,
} from "../store/alojamiento/alojamientoApi";

import {
  useGetRecibidasQuery,
  useGetEnviadasQuery,
  useResponderSolicitudMutation,
  useCancelarSolicitudMutation,
} from "../store/solicitud/solicitudesApi";

import AlojamientoCard from "../components/alojamiento/AlojamientoCard";
import CreatePublicationModal from "../components/modals/CreatePublicationModal";
import SolicitudDetailsModal from "../components/solicitudes/SolicitudDetailsModal";
import AlojamientoDetailsModal from "../components/alojamiento/AlojamientoDetailsModal";

// === CONSTS Y HELPERS DE SOLICITUDES (copiados del Dashboard) ===
const ESTADOS = ["TODOS", "PENDIENTE", "ACEPTADA", "RECHAZADA", "CANCELADA"];

const pillForEstado = (estado) => {
  switch (estado) {
    case "PENDIENTE":
      return "bg-amber-100 text-amber-800";
    case "ACEPTADA":
      return "bg-green-100 text-green-800";
    case "RECHAZADA":
      return "bg-red-100 text-red-700";
    case "CANCELADA":
      return "bg-gray-200 text-gray-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const ProveedorDashboardPage = () => {
  const { user, logout } = useAuth();

  // Perfil
  const { data: perfil, isLoading: perfilLoading } = useGetMiPerfilQuery();

  // Publicaciones propias
  const {
    data: misPublicaciones,
    isLoading: misPublicacionesLoading,
    isError: misPublicacionesError,
  } = useGetMisPublicacionesQuery();

  // Modal de crear alojamiento
  const [showCreateModal, setShowCreateModal] = useState(false);

  // === Estado y hooks para Solicitudes (igual que Dashboard) ===
  const [solicitudesTab, setSolicitudesTab] = useState("recibidas");
  const [estadoFiltro, setEstadoFiltro] = useState("TODOS");
  const [selectedSolicitud, setSelectedSolicitud] = useState(null);
  const [selectedAlojamiento, setSelectedAlojamiento] = useState(null);

  const {
    data: recibidas,
    refetch: refetchRecibidas,
    isFetching: fetchingRecibidas,
  } = useGetRecibidasQuery(undefined, {
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  });

  const {
    data: enviadas,
    refetch: refetchEnviadas,
    isFetching: fetchingEnviadas,
  } = useGetEnviadasQuery(undefined, {
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  });

  const [responderSolicitud, { isLoading: respLoading }] =
    useResponderSolicitudMutation();
  const [cancelarSolicitud, { isLoading: cancelLoading }] =
    useCancelarSolicitudMutation();

  const solicitudesCount = (recibidas?.length ?? 0) + (enviadas?.length ?? 0);

  const filtrarPorEstado = (items) => {
    if (!Array.isArray(items)) return [];
    if (estadoFiltro === "TODOS") return items;
    return items.filter((s) => s?.estado === estadoFiltro);
  };

  const listaRecibidas = useMemo(
    () => filtrarPorEstado(recibidas),
    [recibidas, estadoFiltro]
  );
  const listaEnviadas = useMemo(
    () => filtrarPorEstado(enviadas),
    [enviadas, estadoFiltro]
  );

  const handleAceptar = async (solicitudId) => {
    try {
      await responderSolicitud({
        solicitudId,
        estado: "ACEPTADA",
        motivo: "Aceptada por el propietario",
      }).unwrap();
      await Promise.all([refetchRecibidas(), refetchEnviadas()]);
    } catch (e) {
      console.error("Aceptar error:", e);
      alert("No se pudo aceptar la solicitud.");
    }
  };

  const handleRechazar = async (solicitudId) => {
    const motivo =
      window.prompt(
        "Motivo del rechazo (opcional):",
        "No disponible en esas fechas"
      ) || "Rechazada por el propietario";
    try {
      await responderSolicitud({
        solicitudId,
        estado: "RECHAZADA",
        motivo,
      }).unwrap();
      await Promise.all([refetchRecibidas(), refetchEnviadas()]);
    } catch (e) {
      console.error("Rechazar error:", e);
      alert("No se pudo rechazar la solicitud.");
    }
  };

  const handleCancelar = async (solicitudId) => {
    if (!window.confirm("¿Cancelar tu solicitud?")) return;
    try {
      await cancelarSolicitud(solicitudId).unwrap();
      await Promise.all([refetchRecibidas(), refetchEnviadas()]);
    } catch (e) {
      console.error("Cancelar error:", e);
      alert("No se pudo cancelar la solicitud.");
    }
  };

  // Componente interno para un item de solicitud (copiado del Dashboard)
  const SolicitudItem = ({ s, tipo }) => (
    <li className="p-4 rounded-xl border border-gray-200">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <div className="font-semibold text-gray-800">Solicitud #{s.id}</div>
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${pillForEstado(
                s?.estado
              )}`}
            >
              {s?.estado || "—"}
            </span>
          </div>

          {s?.fechaSolicitud && (
            <div className="text-sm text-gray-600">
              Fecha: {new Date(s.fechaSolicitud).toLocaleString()}
            </div>
          )}
          {s?.fechaRespuesta && (
            <div className="text-sm text-gray-600">
              Respuesta: {new Date(s.fechaRespuesta).toLocaleString()}
            </div>
          )}

          {s?.alojamiento?.titulo ||
          s?.alojamiento?.nombre ||
          s?.alojamientoId ? (
            <div className="text-sm text-gray-600">
              Alojamiento:{" "}
              {s.alojamiento?.titulo ||
                s.alojamiento?.nombre ||
                s.alojamientoId}
            </div>
          ) : null}

          <div className="text-sm text-gray-700 mt-1">
            Mensaje: {s?.mensaje}
          </div>
          {s?.ofertaPrecio != null && (
            <div className="text-sm text-gray-700">
              Oferta: ${s.ofertaPrecio}
            </div>
          )}
          {s?.motivoRechazo && s?.estado === "RECHAZADA" && (
            <div className="text-sm text-red-600 mt-1">
              Motivo: {s.motivoRechazo}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 min-w-[200px] items-end">
          <button
            onClick={() => setSelectedSolicitud(s)}
            className="px-3 py-2 rounded-lg font-semibold border text-gray-700 hover:bg-gray-50"
          >
            Ver detalles
          </button>

          {tipo === "recibidas" && s?.estado === "PENDIENTE" && (
            <>
              <button
                onClick={() => handleAceptar(s.id)}
                disabled={respLoading}
                className="px-3 py-2 rounded-lg font-semibold text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
              >
                Aceptar
              </button>
              <button
                onClick={() => handleRechazar(s.id)}
                disabled={respLoading}
                className="px-3 py-2 rounded-lg font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
              >
                Rechazar
              </button>
            </>
          )}

          {tipo === "enviadas" && s?.estado === "PENDIENTE" && (
            <button
              onClick={() => handleCancelar(s.id)}
              disabled={cancelLoading}
              className="px-3 py-2 rounded-lg font-semibold text-red-600 bg-red-100 hover:bg-red-200 disabled:opacity-50"
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    </li>
  );

  // Avatar inicial
  const nombreMostrar = perfil?.nombre || user?.nombre || "Usuario";
  const emailMostrar = perfil?.email || user?.email;
  const inicial = (nombreMostrar?.charAt(0) || "U").toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900">
              Panel de anfitrión
            </h1>
            <p className="text-sm text-slate-500">
              Gestiona tus alojamientos y solicitudes de estudiantes.
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Info de usuario */}
            <div className="hidden sm:flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium text-slate-800">
                  {nombreMostrar}
                </p>
                <p className="text-xs text-slate-500">{emailMostrar}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 text-white grid place-items-center text-sm font-semibold">
                {inicial}
              </div>
            </div>

            {/* Botón salir */}
            <button
              type="button"
              onClick={logout}
              className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-red-600 border border-slate-200 rounded-full px-3 py-1.5 hover:border-red-300 transition"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Acciones principales */}
        <section className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Tus publicaciones
            </h2>
            <p className="text-sm text-slate-500">
              Publica nuevos alojamientos y revisa los que ya tienes activos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:brightness-110 transition"
          >
            <span>Publicar nuevo alojamiento</span>
            <span className="text-base" aria-hidden="true">
              +
            </span>
          </button>
        </section>

        {/* Grid principal */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna principal: publicaciones */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-slate-800 mb-3">
                Tus alojamientos publicados
              </h3>

              {misPublicacionesLoading && (
                <p className="text-sm text-slate-500">
                  Cargando publicaciones…
                </p>
              )}

              {misPublicacionesError && (
                <p className="text-sm text-red-500">
                  Ocurrió un error al cargar tus publicaciones.
                </p>
              )}

              {!misPublicacionesLoading &&
                !misPublicacionesError &&
                (!misPublicaciones || misPublicaciones.length === 0) && (
                  <div className="text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl p-4 text-center">
                    Aún no has publicado ningún alojamiento.{" "}
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(true)}
                      className="text-purple-600 hover:text-purple-700 font-medium"
                    >
                      Crea tu primera publicación.
                    </button>
                  </div>
                )}

              <div className="mt-3 space-y-3">
                {misPublicaciones?.map((aloja) => (
                  <AlojamientoCard
                    key={aloja.id}
                    alojamiento={aloja}
                    isOwner
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Columna lateral: perfil + solicitudes */}
          <div className="space-y-4">
            {/* Resumen de perfil */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-slate-800 mb-3">
                Tu perfil como proveedor
              </h3>

              {perfilLoading && (
                <p className="text-sm text-slate-500">Cargando perfil…</p>
              )}

              {perfil && !perfilLoading && (
                <div className="space-y-2 text-sm text-slate-700">
                  <p>
                    <span className="font-medium">Nombre:</span>{" "}
                    {perfil.nombre}
                  </p>
                  <p>
                    <span className="font-medium">Correo:</span>{" "}
                    {perfil.email}
                  </p>
                  {perfil.telefono && (
                    <p>
                      <span className="font-medium">Teléfono:</span>{" "}
                      {perfil.telefono}
                    </p>
                  )}
                </div>
              )}

              <button
                type="button"
                className="mt-4 w-full inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Editar información básica
              </button>
            </div>

            {/* Solicitudes (copiada del Dashboard, adaptada a card lateral) */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-800">
                  Solicitudes
                </h3>
                {solicitudesCount > 0 && (
                  <span className="inline-flex items-center justify-center text-xs font-bold bg-purple-600 text-white rounded-full min-w-[20px] h-5 px-1">
                    {solicitudesCount}
                  </span>
                )}
              </div>

              {/* Tabs recibidas/enviadas */}
              <div className="flex gap-2 mb-3">
                {["recibidas", "enviadas"].map((k) => (
                  <button
                    key={k}
                    onClick={() => setSolicitudesTab(k)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      solicitudesTab === k
                        ? "bg-purple-100 text-purple-700"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {k === "recibidas" ? "Recibidas" : "Enviadas"}
                  </button>
                ))}
              </div>

              {/* Filtro por estado */}
              <div className="flex flex-wrap gap-1 mb-3">
                {ESTADOS.map((e) => (
                  <button
                    key={e}
                    onClick={() => setEstadoFiltro(e)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      estadoFiltro === e
                        ? "bg-purple-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>

              {/* Lista de solicitudes */}
              <div className="max-h-80 overflow-y-auto space-y-2">
                {solicitudesTab === "recibidas" ? (
                  fetchingRecibidas ? (
                    <p className="text-xs text-slate-500">
                      Cargando recibidas…
                    </p>
                  ) : listaRecibidas?.length ? (
                    <ul className="space-y-2">
                      {listaRecibidas.map((s) => (
                        <SolicitudItem key={s.id} s={s} tipo="recibidas" />
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-500">
                      No tienes solicitudes recibidas.
                    </p>
                  )
                ) : fetchingEnviadas ? (
                  <p className="text-xs text-slate-500">Cargando enviadas…</p>
                ) : listaEnviadas?.length ? (
                  <ul className="space-y-2">
                    {listaEnviadas.map((s) => (
                      <SolicitudItem key={s.id} s={s} tipo="enviadas" />
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">
                    No has enviado solicitudes.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Modal para crear publicación */}
      {showCreateModal && (
        <CreatePublicationModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
        />
      )}

      {/* Modal Detalles Solicitud */}
      {selectedSolicitud && (
        <SolicitudDetailsModal
          open={!!selectedSolicitud}
          solicitud={selectedSolicitud}
          onClose={() => setSelectedSolicitud(null)}
          onViewAlojamiento={(a) => setSelectedAlojamiento(a)}
        />
      )}

      {/* Modal Detalles Alojamiento */}
      {selectedAlojamiento && (
        <AlojamientoDetailsModal
          open={!!selectedAlojamiento}
          alojamiento={selectedAlojamiento}
          onClose={() => setSelectedAlojamiento(null)}
        />
      )}
    </div>
  );
};

export default ProveedorDashboardPage;
