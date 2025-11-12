// src/pages/DashboardPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../hooks/useAuth";

import {
  useGetAlojamientosQuery,
  useGetMisPublicacionesQuery,
} from "../store/alojamiento/alojamientoApi";

import {
  useGetMiPerfilQuery,
  useGetMisEstadisticasQuery,
  useBuscarUsuariosQuery,
  useGetSeguidoresQuery,
  useGetSiguiendoQuery,
} from "../store/usuario/usuariosApi";

import {
  useGetRecibidasQuery,
  useGetEnviadasQuery,
  useResponderSolicitudMutation,
  useCancelarSolicitudMutation,
} from "../store/solicitud/solicitudesApi";

// FastAPI (recomm)
import { useGetRecomendadosQuery } from "../store/recomm/recommApi";

// Favoritos (sección en perfil)
import { useGetMisFavoritosQuery } from "../store/favorito/favoritosApi";

import SearchFilters from "../components/alojamiento/SearchFilters";
import AlojamientoCard from "../components/alojamiento/AlojamientoCard";
import CreatePublicationModal from "../components/modals/CreatePublicationModal";
import PreferenciasModal from "../components/modals/PreferenciasModal";
import InteresesModal from "../components/modals/InteresesModal";
import OnboardingModal from "../components/onboarding/OnboardingModal";
import UserProfileCard from "../components/social/UserProfileCard";
import UserProfileModal from "../components/social/UserProfileModal";
import RecommendationsGrid from "../components/social/RecommendationsGrid";
import SolicitudDetailsModal from "../components/solicitudes/SolicitudDetailsModal";
import AlojamientoDetailsModal from "../components/alojamiento/AlojamientoDetailsModal";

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

const Dashboard = () => {
  const { user, logout } = useAuth();

  const [filters, setFilters] = useState({
    precioMin: "",
    precioMax: "",
    distanciaMax: "",
    orden: "precio-asc",
  });

  const [activeTab, setActiveTab] = useState("marketplace");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPreferenciasModal, setShowPreferenciasModal] = useState(false);
  const [showInteresesModal, setShowInteresesModal] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedSolicitud, setSelectedSolicitud] = useState(null);
  const [selectedAlojamiento, setSelectedAlojamiento] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Subpestañas y filtro para solicitudes
  const [solicitudesTab, setSolicitudesTab] = useState("recibidas");
  const [estadoFiltro, setEstadoFiltro] = useState("TODOS");

  useEffect(() => {
    const onboardingCompleted = localStorage.getItem("onboardingCompleted");
    if (!onboardingCompleted) setShowOnboarding(true);
  }, []);

  const { data: miPerfil } = useGetMiPerfilQuery();
  const { data: estadisticas } = useGetMisEstadisticasQuery();

  const myId = miPerfil?.id;
  const { data: seguidores } = useGetSeguidoresQuery(myId, { skip: !myId });
  const { data: siguiendo } = useGetSiguiendoQuery(myId, { skip: !myId });

  const {
    data: usuariosBuscados,
    isLoading: buscLoading,
    isFetching: buscFetching,
  } = useBuscarUsuariosQuery(searchTerm, { skip: !searchTerm?.trim() });

  const userIdForReco = miPerfil?.id ?? user?.id;
  const {
    data: recomendados = [],
    isLoading: recLoading,
    isFetching: recFetching,
    error: recError,
    refetch: refetchReco,
  } = useGetRecomendadosQuery(
    { userId: userIdForReco, topN: 12 },
    { skip: !userIdForReco }
  );

  const {
    data: alojamientos,
    isLoading,
    error,
  } = useGetAlojamientosQuery(filters);
  const { data: misPublicaciones } = useGetMisPublicacionesQuery();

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

  useEffect(() => {
    if (activeTab === "solicitudes") {
      refetchRecibidas();
      refetchEnviadas();
    }
  }, [activeTab, refetchRecibidas, refetchEnviadas]);

  const [responderSolicitud, { isLoading: respLoading }] =
    useResponderSolicitudMutation();
  const [cancelarSolicitud, { isLoading: cancelLoading }] =
    useCancelarSolicitudMutation();

  const handleUserClick = (usuario) => setSelectedUser(usuario);

  const solicitudesCount = recibidas?.length ?? 0;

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

  const {
    data: favData,
    isLoading: favLoading,
    error: favError,
    refetch: refetchFav,
  } = useGetMisFavoritosQuery(undefined, { skip: activeTab !== "perfil" });

  const favoritos = Array.isArray(favData)
    ? favData
    : favData?.alojamientos || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-bold text-purple-600">UniStay</h1>

              <nav className="hidden md:flex space-x-1 ml-8">
                {[
                  { key: "marketplace", label: "🏠 Marketplace" },
                  { key: "compañeros", label: "🤝 Compañeros" },
                  { key: "solicitudes", label: "📨 Solicitudes" },
                  { key: "perfil", label: "👤 Mi Perfil" },
                ].map((tab) => {
                  const isActive = activeTab === tab.key;
                  const base = `px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-purple-100 text-purple-700"
                      : "text-gray-700 hover:bg-gray-100"
                  }`;
                  return (
                    <button
                      key={tab.key}
                      className={base}
                      onClick={() => {
                        setActiveTab(tab.key);
                        if (tab.key === "compañeros" && userIdForReco)
                          refetchReco();
                        if (tab.key === "perfil") refetchFav();
                      }}
                    >
                      <span className="inline-flex items-center gap-2">
                        {tab.label}
                        {tab.key === "solicitudes" && solicitudesCount > 0 && (
                          <span className="inline-flex items-center justify-center text-xs font-bold bg-purple-600 text-white rounded-full min-w-[20px] h-5 px-1">
                            {solicitudesCount}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Search y usuario */}
            <div className="flex items-center space-x-4">
              {activeTab === "compañeros" && (
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Buscar compañeros..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  <span className="absolute right-3 top-2 text-gray-400">
                    🔍
                  </span>
                </div>
              )}

              <button
                className="bg-gradient-to-r from-purple-600 to-blue-500 text-white px-4 py-2 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-600 transition-all duration-300 text-sm"
                onClick={() => setShowCreateModal(true)}
              >
                + Publicar
              </button>

              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {miPerfil?.nombre?.charAt(0) ||
                    user?.nombre?.charAt(0)?.toUpperCase()}
                </div>
                <button
                  onClick={logout}
                  className="text-gray-500 hover:text-red-600 text-xs transition-colors"
                >
                  Salir
                </button>
              </div>
            </div>
          </div>

          {/* Tabs móviles */}
          <div className="flex md:hidden space-x-1 pb-2 overflow-x-auto">
            {["marketplace", "compañeros", "solicitudes", "perfil"].map((k) => (
              <button
                key={k}
                className={`px-3 py-2 rounded-lg font-semibold text-sm whitespace-nowrap ${
                  activeTab === k
                    ? "bg-purple-100 text-purple-700"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
                onClick={() => {
                  setActiveTab(k);
                  if (k === "compañeros" && userIdForReco) refetchReco();
                  if (k === "perfil") refetchFav();
                }}
              >
                {k === "marketplace"
                  ? "🏠 Marketplace"
                  : k === "compañeros"
                  ? "🤝 Compañeros"
                  : k === "solicitudes"
                  ? "📨 Solicitudes"
                  : "👤 Perfil"}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {miPerfil?.nombre?.charAt(0) ||
                      user?.nombre?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {miPerfil?.nombre || user?.nombre}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {miPerfil?.carrera || "Estudiante"}
                    </p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Seguidores</span>
                    <span className="font-semibold text-purple-600">
                      {estadisticas?.seguidores ?? "0"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Siguiendo</span>
                    <span className="font-semibold">
                      {estadisticas?.siguiendo ?? "0"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Publicaciones</span>
                    <span className="font-semibold">
                      {misPublicaciones?.length ?? "0"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Acciones Rápidas
                </h3>
                <div className="space-y-3">
                  <button
                    className="w-full bg-white border-2 border-gray-300 text-gray-700 px-4 py-3 rounded-xl font-semibold hover:border-purple-500 hover:text-purple-600 transition-all duration-300 text-left flex items-center space-x-2"
                    onClick={() => setShowPreferenciasModal(true)}
                  >
                    <span>⚙️</span>
                    <span>Preferencias</span>
                  </button>
                  <button
                    className="w-full bg-white border-2 border-gray-300 text-gray-700 px-4 py-3 rounded-xl font-semibold hover:border-purple-500 hover:text-purple-600 transition-all duration-300 text-left flex items-center space-x-2"
                    onClick={() => setShowInteresesModal(true)}
                  >
                    <span>🎭</span>
                    <span>Intereses</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* Content */}
          <main className="lg:col-span-3">
            {/* MARKETPLACE */}
            {activeTab === "marketplace" && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">
                    🏠 Marketplace
                  </h2>
                  <SearchFilters
                    filters={filters}
                    onFiltersChange={setFilters}
                  />
                </div>

                {isLoading ? (
                  <div className="text-center py-12">
                    <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Buscando alojamientos...</p>
                  </div>
                ) : error ? (
                  <div className="text-center py-12">
                    <p className="text-red-600">
                      Error al cargar los alojamientos
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {alojamientos?.map((a) => (
                      <AlojamientoCard
                        key={a.id}
                        alojamiento={a}
                        isOwner={false}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* COMPAÑEROS */}
            {activeTab === "compañeros" && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">
                    🤝 Compañeros
                  </h2>
                  <p className="text-gray-600">
                    Busca por nombre o revisa tus recomendados por
                    compatibilidad
                  </p>
                </div>

                {searchTerm?.trim() ? (
                  <>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Resultados para “{searchTerm}”
                    </h3>
                    {buscLoading || buscFetching ? (
                      <p className="text-gray-600">Buscando…</p>
                    ) : usuariosBuscados?.length ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {usuariosBuscados.map((u) => (
                          <UserProfileCard
                            key={u.id}
                            user={u}
                            onUserClick={handleUserClick}
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-600">
                        No se encontraron usuarios.
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Recomendados para ti
                    </h3>
                    <RecommendationsGrid
                      loading={recLoading || recFetching}
                      error={recError}
                      data={recomendados}
                      onUserClick={handleUserClick}
                    />
                  </>
                )}
              </div>
            )}

            {/* SOLICITUDES */}
            {activeTab === "solicitudes" && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">
                    📨 Solicitudes
                  </h2>
                  <div className="flex gap-2">
                    {["recibidas", "enviadas"].map((k) => (
                      <button
                        key={k}
                        onClick={() => setSolicitudesTab(k)}
                        className={`px-3 py-2 rounded-lg text-sm font-semibold ${
                          solicitudesTab === k
                            ? "bg-purple-100 text-purple-700"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        {k === "recibidas" ? "Recibidas" : "Enviadas"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <span className="text-sm text-gray-600">Estado:</span>
                  <div className="flex flex-wrap gap-2">
                    {ESTADOS.map((e) => (
                      <button
                        key={e}
                        onClick={() => setEstadoFiltro(e)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                          estadoFiltro === e
                            ? "bg-purple-600 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>

                {solicitudesTab === "recibidas" ? (
                  fetchingRecibidas ? (
                    <p className="text-gray-600">Cargando recibidas…</p>
                  ) : listaRecibidas?.length ? (
                    <ul className="space-y-3">
                      {listaRecibidas.map((s) => (
                        <SolicitudItem key={s.id} s={s} tipo="recibidas" />
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-600">
                      No tienes solicitudes recibidas.
                    </p>
                  )
                ) : fetchingEnviadas ? (
                  <p className="text-gray-600">Cargando enviadas…</p>
                ) : listaEnviadas?.length ? (
                  <ul className="space-y-3">
                    {listaEnviadas.map((s) => (
                      <SolicitudItem key={s.id} s={s} tipo="enviadas" />
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-600">No has enviado solicitudes.</p>
                )}
              </div>
            )}

            {/* PERFIL */}
            {activeTab === "perfil" && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="text-center mb-8">
                  <div className="w-24 h-24 bg-gradient-to-r from-purple-600 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-3xl mx-auto mb-4">
                    {miPerfil?.nombre?.charAt(0) ||
                      user?.nombre?.charAt(0)?.toUpperCase()}
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    {miPerfil?.nombre || user?.nombre}
                  </h2>
                  <p className="text-gray-600">
                    {miPerfil?.email || user?.email}
                  </p>
                  {miPerfil?.carrera && (
                    <p className="text-purple-600 font-semibold mt-1">
                      {miPerfil.carrera}{" "}
                      {miPerfil.semestre && `• Semestre ${miPerfil.semestre}`}
                    </p>
                  )}
                </div>

                {miPerfil?.bio && (
                  <div className="bg-gray-50 p-4 rounded-xl mb-6">
                    <p className="text-gray-700 italic">"{miPerfil.bio}"</p>
                  </div>
                )}

                {/* Preferencias / Intereses */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="bg-gray-50 p-6 rounded-xl">
                    <h3 className="font-semibold text-gray-800 mb-4">
                      Mis Preferencias
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Presupuesto:</span>
                        <span className="font-semibold">$800/mes</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tipo preferido:</span>
                        <span className="font-semibold">Departamento</span>
                      </div>
                      <button
                        onClick={() => setShowPreferenciasModal(true)}
                        className="text-purple-600 hover:text-purple-700 text-sm font-semibold mt-2"
                      >
                        Editar preferencias →
                      </button>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-xl">
                    <h3 className="font-semibold text-gray-800 mb-4">
                      Mis Intereses
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Personalidad:</span>
                        <span className="font-semibold">Equilibrado</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Limpieza:</span>
                        <span className="font-semibold">Alto</span>
                      </div>
                      <button
                        onClick={() => setShowInteresesModal(true)}
                        className="text-purple-600 hover:text-purple-700 text-sm font-semibold mt-2"
                      >
                        Editar intereses →
                      </button>
                    </div>
                  </div>
                </div>

                {/* Alojamientos favoritos */}
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 mb-8">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">
                      Alojamientos favoritos
                    </h3>
                    <button
                      onClick={() => refetchFav()}
                      className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                    >
                      Refrescar
                    </button>
                  </div>

                  {favLoading ? (
                    <p className="text-gray-600">Cargando favoritos…</p>
                  ) : favError ? (
                    <p className="text-red-600">
                      No se pudieron cargar tus favoritos.
                    </p>
                  ) : favoritos.length === 0 ? (
                    <p className="text-gray-600">
                      Aún no has agregado alojamientos a favoritos.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {favoritos.map((a) => (
                        <div
                          key={a.id}
                          onClick={() => setSelectedAlojamiento(a)}
                          className="cursor-pointer"
                        >
                          <AlojamientoCard
                            alojamiento={a}
                            isOwner={false}
                            onFavoritoChange={() => refetchFav()}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Seguidores / Siguiendo */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <h3 className="font-semibold text-gray-800 mb-4">
                      Seguidores ({seguidores?.length ?? 0})
                    </h3>
                    {seguidores?.length ? (
                      <ul className="space-y-3">
                        {seguidores.map((u) => (
                          <li
                            key={u.id}
                            className="flex items-center justify-between"
                          >
                            <button
                              onClick={() => setSelectedUser(u)}
                              className="text-gray-800 font-medium hover:text-purple-700"
                            >
                              {u.nombre}
                            </button>
                            <span className="text-xs text-gray-500">
                              {u.carrera ? `${u.carrera}` : ""}
                              {u.semestre ? ` • Sem ${u.semestre}` : ""}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-600 text-sm">
                        Aún no tienes seguidores.
                      </p>
                    )}
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <h3 className="font-semibold text-gray-800 mb-4">
                      Siguiendo ({siguiendo?.length ?? 0})
                    </h3>
                    {siguiendo?.length ? (
                      <ul className="space-y-3">
                        {siguiendo.map((u) => (
                          <li
                            key={u.id}
                            className="flex items-center justify-between"
                          >
                            <button
                              onClick={() => setSelectedUser(u)}
                              className="text-gray-800 font-medium hover:text-purple-700"
                            >
                              {u.nombre}
                            </button>
                            <span className="text-xs text-gray-500">
                              {u.carrera ? `${u.carrera}` : ""}
                              {u.semestre ? ` • Sem ${u.semestre}` : ""}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-600 text-sm">
                        No sigues a nadie todavía.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Modales globales */}
      {showCreateModal && (
        <CreatePublicationModal onClose={() => setShowCreateModal(false)} />
      )}
      {showPreferenciasModal && (
        <PreferenciasModal onClose={() => setShowPreferenciasModal(false)} />
      )}
      {showInteresesModal && (
        <InteresesModal onClose={() => setShowInteresesModal(false)} />
      )}
      {showOnboarding && <OnboardingModal />}

      {selectedUser && (
        <UserProfileModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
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

export default Dashboard;
