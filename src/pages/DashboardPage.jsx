// src/pages/DashboardPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../hooks/useAuth";

import {
  Home,
  Users,
  Inbox,
  User,
  Search,
  Calendar,
  House,
  DollarSign,
  AlertTriangle,
  LogOut,
  Plus,
  Eye,
  Check,
  X,
} from "lucide-react";

import {
  useGetAlojamientosQuery,
  useGetMisPublicacionesQuery,
} from "../store/alojamiento/alojamientoApi";

import {
  useGetMiPerfilCompletoQuery,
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

import RecommendationBadges from "../components/social/RecommendationBadges";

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
import SolicitudDetailsModal from "../components/solicitudes/SolicitudDetailsModal";
import AlojamientoDetailsModal from "../components/alojamiento/AlojamientoDetailsModal";

import RecommendationSection from "../components/social/RecommendationSection";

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

  // Perfil completo (usuario + preferencia + interes)
  const { data: perfilCompleto, isLoading: perfilLoading } =
    useGetMiPerfilCompletoQuery();

  // Atajos
  const miPerfil = perfilCompleto?.usuario;
  const preferencias = perfilCompleto?.preferencia;
  const intereses = perfilCompleto?.interes;

  // URL de foto de perfil (si la guardas como nombre de archivo)
  const avatarUrl = miPerfil?.fotoPerfil
    ? `http://localhost:8084/api/uploads/perfiles/${miPerfil.fotoPerfil}`
    : null;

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

  const { data: recomendados = [], refetch: refetchReco } =
    useGetRecomendadosQuery(
      { userId: userIdForReco, topN: 12 },
      { skip: !userIdForReco }
    );
  const recomendadosNormalizados = recomendados.map((u) => ({
    ...u,
    compatibilidad: Math.round((u.similitud ?? 0) * 100),
  }));

  console.log("RECOMENDADOS => ", recomendados);

  const {
    data: alojamientos,
    isLoading,
    error,
  } = useGetAlojamientosQuery(filters);
  const {
    data: misPublicaciones,
    isLoading: misPublicacionesLoading,
    error: misPublicacionesError,
  } = useGetMisPublicacionesQuery();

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

  // Subpestaña del Marketplace
  const [activeSubTab, setActiveSubTab] = useState("explorar");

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
              <h1 className="text-2xl font-bold text-gray-900">UniStay</h1>

              <nav className="hidden md:flex ml-8 gap-2">
                {[
                  {
                    key: "marketplace",
                    label: "Marketplace",
                    icon: <Home size={18} />,
                  },
                  {
                    key: "compañeros",
                    label: "Compañeros",
                    icon: <Users size={18} />,
                  },
                  {
                    key: "solicitudes",
                    label: "Solicitudes",
                    icon: <Inbox size={18} />,
                  },
                  {
                    key: "perfil",
                    label: "Mi perfil",
                    icon: <User size={18} />,
                  },
                ].map((tab) => {
                  const isActive = activeTab === tab.key;

                  return (
                    <button
                      key={tab.key}
                      onClick={() => {
                        setActiveTab(tab.key);
                        if (tab.key === "compañeros" && userIdForReco)
                          refetchReco();
                        if (tab.key === "perfil") refetchFav();
                      }}
                      className={`px-4 py-2 rounded-2xl font-semibold flex items-center gap-2 transition-all duration-200
          ${
            isActive
              ? "bg-indigo-600 text-white shadow-sm"
              : "bg-white text-slate-700 border hover:bg-slate-50"
          }`}
                    >
                      <span className="flex items-center gap-2">
                        {tab.icon}
                        {tab.label}
                      </span>

                      {/* Badge contador solicitudes */}
                      {tab.key === "solicitudes" && solicitudesCount > 0 && (
                        <span className="ml-1 inline-flex items-center justify-center text-xs font-bold bg-rose-600 text-white rounded-full min-w-[22px] h-5 px-1">
                          {solicitudesCount}
                        </span>
                      )}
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
                className="bg-indigo-600 text-white px-4 py-2 rounded-full font-semibold hover:bg-indigo-700 transition-all text-sm shadow-sm"
                onClick={() => setShowCreateModal(true)}
              >
                Publicar Alojamiento +
              </button>

              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm ring-2 ring-white">
                  {miPerfil?.nombre?.charAt(0) ||
                    user?.nombre?.charAt(0)?.toUpperCase()}
                </div>

                <button
                  onClick={logout}
                  className="flex items-center gap-1 text-gray-500 hover:text-red-600 text-xs font-medium"
                >
                  <LogOut size={14} />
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
              {/* Perfil compacto */}
              <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-blue-500 flex items-center justify-center text-white font-bold text-lg shadow">
                      {(
                        miPerfil?.nombre?.charAt(0) ||
                        user?.nombre?.charAt(0) ||
                        "U"
                      ).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-gray-900 truncate">
                        {miPerfil?.nombre || user?.nombre || "Usuario"}
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="px-2 py-0.5 text-xs rounded-full bg-purple-50 text-purple-700 border border-purple-100">
                          {miPerfil?.carrera || "Estudiante"}
                        </span>
                        {miPerfil?.semestre ? (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-gray-50 text-gray-700 border border-gray-200">
                            Sem. {miPerfil.semestre}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Métricas */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-gray-100 p-3 text-center">
                      <div className="text-xs text-gray-500">Seguidores</div>
                      <div className="mt-1 text-sm font-semibold text-purple-700">
                        {estadisticas?.seguidores ?? 0}
                      </div>
                    </div>
                    <div className="rounded-xl border border-gray-100 p-3 text-center">
                      <div className="text-xs text-gray-500">Siguiendo</div>
                      <div className="mt-1 text-sm font-semibold text-gray-900">
                        {estadisticas?.siguiendo ?? 0}
                      </div>
                    </div>
                    <div className="rounded-xl border border-gray-100 p-3 text-center">
                      <div className="text-xs text-gray-500">Publicaciones</div>
                      <div className="mt-1 text-sm font-semibold text-gray-900">
                        {misPublicaciones?.length ?? 0}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Filtros */}
              <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 pt-5 pb-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-900">
                      Filtros
                    </h3>
                    <span className="text-xs text-gray-500">Marketplace</span>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <div className="h-px bg-gray-100 my-4" />
                  {/* Tu componente de filtros tal cual, incrustado */}
                  <SearchFilters
                    filters={filters}
                    onFiltersChange={setFilters}
                  />
                </div>
              </section>

              {/* Acciones rápidas */}
              <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-6">
                  <h3 className="text-sm font-semibold text-gray-900 mb-4">
                    Acciones rápidas
                  </h3>

                  <div className="space-y-3">
                    <button
                      onClick={() => setShowPreferenciasModal(true)}
                      className="w-full group rounded-xl border-2 border-gray-200 hover:border-purple-500 transition-colors px-4 py-3 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-gray-50 group-hover:bg-purple-50 flex items-center justify-center">
                          <span className="text-base">⚙️</span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-800 group-hover:text-purple-700">
                            Preferencias
                          </div>
                          <div className="text-xs text-gray-500">
                            Presupuesto, tipo, reglas…
                          </div>
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => setShowInteresesModal(true)}
                      className="w-full group rounded-xl border-2 border-gray-200 hover:border-purple-500 transition-colors px-4 py-3 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-gray-50 group-hover:bg-purple-50 flex items-center justify-center">
                          <span className="text-base">🎭</span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-800 group-hover:text-purple-700">
                            Intereses
                          </div>
                          <div className="text-xs text-gray-500">
                            Hábitos, compatibilidad…
                          </div>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </aside>

          {/* Content */}
          <main className="lg:col-span-3">
            {/* MARKETPLACE */}
            {activeTab === "marketplace" && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                {/* Encabezado con subtabs */}
                <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                  <h2 className="text-2xl font-bold text-gray-800">
                    🏠 Marketplace
                  </h2>

                  {/* Subpestañas */}
                  <div className="flex gap-2 bg-gray-100 rounded-lg p-1">
                    {[
                      { key: "explorar", label: "Explorar" },
                      { key: "mias", label: "Mis Publicaciones" },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setActiveSubTab(tab.key)}
                        className={`px-4 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
                          activeSubTab === tab.key
                            ? "bg-white shadow-sm text-purple-700"
                            : "text-gray-600 hover:text-purple-600"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Contenido dinámico */}
                {activeSubTab === "explorar" ? (
                  isLoading ? (
                    <div className="text-center py-12">
                      <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-gray-600">Buscando alojamientos...</p>
                    </div>
                  ) : error ? (
                    <div className="text-center py-12">
                      <p className="text-red-600">
                        Error al cargar los alojamientos.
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
                  )
                ) : (
                  // Sección Mis publicaciones
                  <div>
                    {misPublicacionesLoading ? (
                      <div className="text-center py-12">
                        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600">
                          Cargando tus publicaciones...
                        </p>
                      </div>
                    ) : misPublicacionesError ? (
                      <div className="text-center py-12">
                        <p className="text-red-600">
                          No se pudieron cargar tus publicaciones.
                        </p>
                      </div>
                    ) : (misPublicaciones?.length ?? 0) === 0 ? (
                      <div className="text-center py-12 text-gray-600">
                        Aún no has publicado ningún alojamiento.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {misPublicaciones.map((a) => (
                          <AlojamientoCard
                            key={a.id}
                            alojamiento={a}
                            isOwner={true}
                          />
                        ))}
                      </div>
                    )}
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
                          <div key={u.id}>
                            <RecommendationBadges
                              reasons={[
                                { icon: "🔥", label: "Alta compatibilidad" },
                                { icon: "🧩", label: "Intereses similares" },
                                { icon: "💰", label: "Presupuesto cercano" },
                              ]}
                            />
                            <UserProfileCard
                              user={u}
                              onUserClick={handleUserClick}
                            />
                          </div>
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
                    <h3 className="text-lg font-semibold text-gray-800 mb-6">
                      Personas recomendadas para ti
                    </h3>

                    <RecommendationSection
                      icon="🔥"
                      title="Alta compatibilidad"
                      subtitle="Usuarios con mayor afinidad general contigo"
                      users={recomendadosNormalizados}
                      onUserClick={handleUserClick}
                    />

                    <RecommendationSection
                      icon="🧩"
                      title="Intereses similares"
                      subtitle="Coincidencias en hobbies, música y estilo de vida"
                      users={recomendadosNormalizados}
                      onUserClick={handleUserClick}
                    />

                    <RecommendationSection
                      icon="💰"
                      title="Presupuesto cercano"
                      subtitle="Personas con un rango económico similar"
                      users={recomendadosNormalizados}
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
                {perfilLoading ? (
                  <div className="text-center py-12">
                    <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Cargando tu perfil...</p>
                  </div>
                ) : (
                  <>
                    {/* HEADER PERFIL */}
                    <div className="flex flex-col items-center mb-8">
                      <div className="relative">
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={miPerfil?.nombre || "Foto de perfil"}
                            className="w-24 h-24 rounded-full object-cover shadow-lg border-4 border-white"
                          />
                        ) : (
                          <div className="w-24 h-24 bg-gradient-to-r from-purple-600 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-3xl shadow-lg">
                            {(
                              miPerfil?.nombre?.charAt(0) ||
                              user?.nombre?.charAt(0) ||
                              "U"
                            ).toUpperCase()}
                          </div>
                        )}

                        <span className="absolute -bottom-1 -right-1 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full shadow">
                          Online
                        </span>
                      </div>

                      <h2 className="mt-4 text-2xl font-bold text-gray-800">
                        {miPerfil?.nombre || user?.nombre}
                      </h2>
                      <p className="text-gray-600">
                        {miPerfil?.email || user?.email}
                      </p>

                      {miPerfil?.carrera && (
                        <p className="text-purple-600 font-semibold mt-1 flex items-center gap-2">
                          🎓 {miPerfil.carrera}
                          {miPerfil.semestre && (
                            <span className="text-gray-500 text-sm">
                              • Semestre {miPerfil.semestre}
                            </span>
                          )}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap justify-center gap-4 text-sm">
                        <div className="px-4 py-2 rounded-full bg-gray-50 border">
                          <span className="text-gray-500">
                            Registrado desde:
                          </span>{" "}
                          <span className="font-semibold text-gray-800">
                            {miPerfil?.fechaRegistro
                              ? new Date(
                                  miPerfil.fechaRegistro
                                ).toLocaleDateString()
                              : "—"}
                          </span>
                        </div>
                        <div className="px-4 py-2 rounded-full bg-gray-50 border">
                          <span className="text-gray-500">Seguidores:</span>{" "}
                          <span className="font-semibold text-purple-700">
                            {miPerfil?.totalSeguidores ??
                              estadisticas?.seguidores ??
                              0}
                          </span>
                        </div>
                        <div className="px-4 py-2 rounded-full bg-gray-50 border">
                          <span className="text-gray-500">Siguiendo:</span>{" "}
                          <span className="font-semibold text-gray-900">
                            {miPerfil?.totalSiguiendo ??
                              estadisticas?.siguiendo ??
                              0}
                          </span>
                        </div>
                      </div>
                    </div>

                    {miPerfil?.bio && (
                      <div className="bg-purple-50 border border-purple-100 p-4 rounded-xl mb-8">
                        <p className="text-gray-700 italic text-center">
                          "{miPerfil.bio}"
                        </p>
                      </div>
                    )}

                    {/* PREFERENCIAS + INTERESES */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                      {/* Preferencias */}
                      <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                            <span className="text-lg">⚙️</span> Mis Preferencias
                          </h3>
                          <button
                            onClick={() => setShowPreferenciasModal(true)}
                            className="text-purple-600 hover:text-purple-700 text-xs font-semibold"
                          >
                            Editar
                          </button>
                        </div>

                        {preferencias ? (
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span>Presupuesto máximo:</span>
                              <span className="font-semibold">
                                {preferencias.presupuestoMax
                                  ? `$${preferencias.presupuestoMax}/mes`
                                  : "No especificado"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Ubicación preferida:</span>
                              <span className="font-semibold">
                                {preferencias.preferenciaUbicacion ||
                                  "No especificado"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Compartir habitación:</span>
                              <span className="font-semibold">
                                {preferencias.compartirHabitacion === true
                                  ? "Sí"
                                  : preferencias.compartirHabitacion === false
                                  ? "No"
                                  : "No especificado"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Fumador:</span>
                              <span className="font-semibold">
                                {preferencias.fumador === true
                                  ? "Sí acepta"
                                  : preferencias.fumador === false
                                  ? "Prefiere no fumadores"
                                  : "No especificado"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Mascotas:</span>
                              <span className="font-semibold">
                                {preferencias.mascotasPermitidas === true
                                  ? "Permitidas"
                                  : preferencias.mascotasPermitidas === false
                                  ? "No permitidas"
                                  : "No especificado"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Horario de descanso:</span>
                              <span className="font-semibold">
                                {preferencias.horasDormirPreferidas ||
                                  "No especificado"}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <p className="text-gray-500 text-sm">
                            Aún no has configurado tus preferencias.{" "}
                            <button
                              onClick={() => setShowPreferenciasModal(true)}
                              className="text-purple-600 hover:text-purple-700 font-semibold"
                            >
                              Configurar ahora →
                            </button>
                          </p>
                        )}
                      </div>

                      {/* Intereses */}
                      <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                            <span className="text-lg">🎭</span> Mis Intereses
                          </h3>
                          <button
                            onClick={() => setShowInteresesModal(true)}
                            className="text-purple-600 hover:text-purple-700 text-xs font-semibold"
                          >
                            Editar
                          </button>
                        </div>

                        {intereses ? (
                          <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                              <span>Personalidad:</span>
                              <span className="font-semibold">
                                {intereses.personalidad || "No especificado"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Nivel de limpieza:</span>
                              <span className="font-semibold">
                                {intereses.nivelLimpieza || "No especificado"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Fiestas:</span>
                              <span className="font-semibold">
                                {intereses.fiestas === true
                                  ? "Le gustan las fiestas"
                                  : intereses.fiestas === false
                                  ? "Prefiere ambientes tranquilos"
                                  : "No especificado"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Horario de estudio:</span>
                              <span className="font-semibold">
                                {intereses.horarioEstudio || "No especificado"}
                              </span>
                            </div>

                            {/* música / deportes / hobbies en chips */}
                            {/* ... (tu bloque actual está bien, solo revisa textos) */}
                          </div>
                        ) : (
                          <p className="text-gray-500 text-sm">
                            Aún no has configurado tus intereses.{" "}
                            <button
                              onClick={() => setShowInteresesModal(true)}
                              className="text-purple-600 hover:text-purple-700 font-semibold"
                            >
                              Configurar ahora →
                            </button>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Favoritos + seguidores/siguiendo (como ya lo tienes) */}
                    {/* ... */}
                  </>
                )}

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
                  ) : (Array.isArray(favoritos) ? favoritos : []).length ===
                    0 ? (
                    <p className="text-gray-600">
                      Aún no has agregado alojamientos a favoritos.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {(favoritos || [])
                        // 🔧 Normaliza por si el backend devuelve { alojamiento: {...}, ... }
                        .map((f) => (f?.alojamiento ? f.alojamiento : f))
                        .map((a) => (
                          <AlojamientoCard
                            key={a.id}
                            alojamiento={a}
                            isOwner={false}
                            onFavoritoChange={() => refetchFav()}
                          />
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
