// src/pages/DashboardPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useDispatch } from "react-redux";
import { useAuth } from "../hooks/useAuth";

import {
  useGetAlojamientosQuery,
  useGetMisPublicacionesQuery,
} from "../store/alojamiento/alojamientoApi";

import {
  useGetMiPerfilQuery,
  useGetMisEstadisticasQuery,
  useBuscarUsuariosQuery,
  useGetRecomendadosQuery,
} from "../store/usuario/usuariosApi";

import {
  useGetRecibidasQuery,
  useGetEnviadasQuery,
  useResponderSolicitudMutation,
  useCancelarSolicitudMutation,
  solicitudesApi,
} from "../store/solicitud/solicitudesApi";

import SearchFilters from "../components/alojamiento/SearchFilters";
import AlojamientoCard from "../components/alojamiento/AlojamientoCard";
import CreatePublicationModal from "../components/modals/CreatePublicationModal";
import PreferenciasModal from "../components/modals/PreferenciasModal";
import InteresesModal from "../components/modals/InteresesModal";
import OnboardingModal from "../components/onboarding/OnboardingModal";
import UserProfileCard from "../components/social/UserProfileCard";
import UserProfileModal from "../components/social/UserProfileModal";
import SolicitudModal from "../components/solicitudes/SolicitudModal";

const ESTADOS = ["TODOS", "PENDIENTE", "ACEPTADA", "RECHAZADA", "CANCELADA"];

const pillForEstado = (estado) => {
  switch (estado) {
    case "PENDIENTE": return "bg-yellow-100 text-yellow-800";
    case "ACEPTADA":  return "bg-green-100 text-green-800";
    case "RECHAZADA": return "bg-red-100 text-red-700";
    case "CANCELADA": return "bg-gray-200 text-gray-700";
    default:          return "bg-gray-100 text-gray-700";
  }
};

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user, logout } = useAuth();

  // ===== UI State =====
  const [activeTab, setActiveTab] = useState("marketplace");
  const [soliSubTab, setSoliSubTab] = useState("recibidas"); // 'recibidas' | 'enviadas'
  const [estadoFilterRec, setEstadoFilterRec] = useState("TODOS");
  const [estadoFilterEnv, setEstadoFilterEnv] = useState("TODOS");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPreferenciasModal, setShowPreferenciasModal] = useState(false);
  const [showInteresesModal, setShowInteresesModal] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [filters, setFilters] = useState({
    precioMin: "",
    precioMax: "",
    distanciaMax: "",
    orden: "precio-asc",
  });

  // Modal crear solicitud
  const [solicitudOpen, setSolicitudOpen] = useState(false);
  const [alojamientoTargetId, setAlojamientoTargetId] = useState(null);

  // Onboarding (si no usas guard)
  useEffect(() => {
    const onboardingCompleted = localStorage.getItem("onboardingCompleted");
    if (!onboardingCompleted) setShowOnboarding(true);
  }, []);

  // ===== Queries =====
  const { data: miPerfil } = useGetMiPerfilQuery();
  const { data: estadisticas } = useGetMisEstadisticasQuery();

  const {
    data: alojamientos,
    isLoading: alLoading,
    error: alError,
  } = useGetAlojamientosQuery(filters);

  const { data: misPublicaciones } = useGetMisPublicacionesQuery();

  // Compañeros
  const { data: usuariosBuscados } = useBuscarUsuariosQuery(searchTerm, {
    skip: !searchTerm?.trim(),
  });
  const { data: recomendados, isLoading: recLoading } = useGetRecomendadosQuery();

  // Solicitudes
  const {
    data: recibidas,
    refetch: refetchRecibidas,
    isFetching: recFetching,
  } = useGetRecibidasQuery(undefined, {
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  });

  const {
    data: enviadas,
    refetch: refetchEnviadas,
    isFetching: envFetching,
  } = useGetEnviadasQuery(undefined, {
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  });

  const [responderSolicitud, { isLoading: respondLoading }] =
    useResponderSolicitudMutation();
  const [cancelarSolicitud, { isLoading: cancelLoading }] =
    useCancelarSolicitudMutation();

  // Refrescar al entrar a la pestaña solicitudes
  useEffect(() => {
    if (activeTab === "solicitudes") {
      refetchRecibidas();
      refetchEnviadas();
    }
  }, [activeTab, refetchRecibidas, refetchEnviadas]);

  // ===== Handlers =====
  const openSolicitud = (alojamientoId) => {
    setAlojamientoTargetId(alojamientoId);
    setSolicitudOpen(true);
  };
  const closeSolicitud = () => {
    setSolicitudOpen(false);
    setAlojamientoTargetId(null);
  };

  const handleSolicitudCreated = async () => {
    setActiveTab("solicitudes");
    setSoliSubTab("enviadas"); // al crear, muestro "Enviadas"
    dispatch(solicitudesApi.util.invalidateTags(["Solicitudes"]));
    await Promise.all([refetchRecibidas(), refetchEnviadas()]);
  };

  const handleUserClick = (usuario) => setSelectedUser(usuario);

  // Recibidas: aceptar / rechazar
  const onAccept = async (solicitudId) => {
    try {
      await responderSolicitud({
        solicitudId,
        estado: "ACEPTADA",
        motivo: "Aceptada por el propietario",
      }).unwrap();
      await refetchRecibidas();
    } catch (e) {
      console.error(e);
      alert("No se pudo aceptar la solicitud.");
    }
  };

  const onReject = async (solicitudId) => {
    const motivo = window.prompt(
      "Motivo del rechazo (opcional):",
      "No disponible en esas fechas"
    );
    try {
      await responderSolicitud({
        solicitudId,
        estado: "RECHAZADA",
        motivo: motivo || "Rechazada por el propietario",
      }).unwrap();
      await refetchRecibidas();
    } catch (e) {
      console.error(e);
      alert("No se pudo rechazar la solicitud.");
    }
  };

  // Enviadas: cancelar si está PENDIENTE
  const onCancel = async (solicitudId) => {
    if (!window.confirm("¿Cancelar esta solicitud?")) return;
    try {
      await cancelarSolicitud(solicitudId).unwrap();
      await refetchEnviadas();
    } catch (e) {
      console.error(e);
      alert("No se pudo cancelar la solicitud.");
    }
  };

  // ===== Filtering (client-side) =====
  const filtradasRecibidas = useMemo(() => {
    if (!recibidas) return [];
    if (estadoFilterRec === "TODOS") return recibidas;
    return recibidas.filter((s) => s.estado === estadoFilterRec);
  }, [recibidas, estadoFilterRec]);

  const filtradasEnviadas = useMemo(() => {
    if (!enviadas) return [];
    if (estadoFilterEnv === "TODOS") return enviadas;
    return enviadas.filter((s) => s.estado === estadoFilterEnv);
  }, [enviadas, estadoFilterEnv]);

  const solicitudesCount = recibidas?.length ?? 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ===== Header ===== */}
      <header className="bg-white shadow-sm sticky top-0 z-40 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo & Tabs */}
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
                  return (
                    <button
                      key={tab.key}
                      className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                        isActive
                          ? "bg-purple-100 text-purple-700"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                      onClick={() => setActiveTab(tab.key)}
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

            {/* Search + User */}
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
                  <span className="absolute right-3 top-2 text-gray-400">🔍</span>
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
                  {miPerfil?.nombre?.charAt(0) || user?.nombre?.charAt(0)?.toUpperCase()}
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
                onClick={() => setActiveTab(k)}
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

      {/* ===== Main ===== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* ===== Sidebar ===== */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Quick Info */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {miPerfil?.nombre?.charAt(0) || user?.nombre?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {miPerfil?.nombre || user?.nombre}
                    </h3>
                    <p className="text-gray-600 text-sm">{miPerfil?.carrera || "Estudiante"}</p>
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
                    <span className="font-semibold">{estadisticas?.siguiendo ?? "0"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Publicaciones</span>
                    <span className="font-semibold">{misPublicaciones?.length ?? "0"}</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Acciones Rápidas</h3>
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

          {/* ===== Content ===== */}
          <main className="lg:col-span-3">
            {/* === Marketplace === */}
            {activeTab === "marketplace" && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">🏠 Marketplace</h2>
                  <SearchFilters filters={filters} onFiltersChange={setFilters} />
                </div>

                {alLoading ? (
                  <div className="text-center py-12">
                    <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Buscando alojamientos...</p>
                  </div>
                ) : alError ? (
                  <div className="text-center py-12">
                    <p className="text-red-600">Error al cargar los alojamientos</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {alojamientos?.map((alojamiento) => (
                      <div key={alojamiento.id} className="relative">
                        <AlojamientoCard alojamiento={alojamiento} isOwner={false} />
                        <div className="mt-3 flex justify-end">
                          <button
                            onClick={() => openSolicitud(alojamiento.id)}
                            className="px-4 py-2 rounded-lg font-semibold text-white bg-gradient-to-r from-purple-600 to-blue-500 hover:brightness-110"
                          >
                            Solicitar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* === Compañeros === */}
            {activeTab === "compañeros" && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">🤝 Compañeros Compatibles</h2>
                  <p className="text-gray-600">Personas con intereses similares a los tuyos</p>
                </div>

                {searchTerm?.trim() ? (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Resultados para "{searchTerm}"
                    </h3>
                    {usuariosBuscados?.length ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {usuariosBuscados.map((u) => (
                          <UserProfileCard key={u.id} user={u} onUserClick={handleUserClick} />
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-600">No se encontraron usuarios.</p>
                    )}
                  </div>
                ) : (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Recomendados para ti</h3>
                    {recLoading ? (
                      <p className="text-gray-600">Cargando recomendados…</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {(recomendados ?? []).map((u) => (
                          <UserProfileCard key={u.id} user={u} onUserClick={handleUserClick} />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* === Solicitudes === */}
            {activeTab === "solicitudes" && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                {/* Sub-tabs */}
                <div className="flex items-center gap-2 mb-4">
                  {["recibidas", "enviadas"].map((k) => {
                    const active = soliSubTab === k;
                    return (
                      <button
                        key={k}
                        onClick={() => setSoliSubTab(k)}
                        className={`px-4 py-2 rounded-lg font-semibold ${
                          active
                            ? "bg-purple-600 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        {k === "recibidas" ? "Recibidas" : "Enviadas"}
                      </button>
                    );
                  })}
                </div>

                {/* Filtro estado */}
                <div className="flex items-center justify-between mb-4">
                  <p className="text-gray-600">
                    {soliSubTab === "recibidas"
                      ? "Solicitudes que otros te enviaron"
                      : "Solicitudes que tú enviaste"}
                  </p>
                  <select
                    className="border rounded-lg px-3 py-2 text-sm"
                    value={soliSubTab === "recibidas" ? estadoFilterRec : estadoFilterEnv}
                    onChange={(e) =>
                      soliSubTab === "recibidas"
                        ? setEstadoFilterRec(e.target.value)
                        : setEstadoFilterEnv(e.target.value)
                    }
                  >
                    {ESTADOS.map((e) => (
                      <option key={e} value={e}>{e}</option>
                    ))}
                  </select>
                </div>

                {/* Recibidas */}
                {soliSubTab === "recibidas" && (
                  <>
                    <div className="flex items-center gap-2 mb-2">
                      {recFetching && (
                        <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600">
                          Actualizando…
                        </span>
                      )}
                      <span className="text-sm text-gray-500">
                        Total: {filtradasRecibidas.length}
                      </span>
                    </div>

                    {filtradasRecibidas.length ? (
                      <ul className="space-y-3">
                        {filtradasRecibidas.map((s) => (
                          <li key={s.id} className="p-4 rounded-xl border border-gray-200">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-gray-800">
                                    Solicitud #{s.id}
                                  </span>
                                  <span className={`text-xs px-2 py-1 rounded-full ${pillForEstado(s.estado)}`}>
                                    {s.estado}
                                  </span>
                                </div>
                                <div className="text-sm text-gray-600">
                                  Fecha: {new Date(s.fechaSolicitud).toLocaleString()}
                                </div>
                                {s.alojamiento?.titulo && (
                                  <div className="text-sm text-gray-600">
                                    Alojamiento: {s.alojamiento.titulo}
                                  </div>
                                )}
                                <div className="text-sm text-gray-700 mt-1">Mensaje: {s.mensaje}</div>
                                {s.ofertaPrecio != null && (
                                  <div className="text-sm text-gray-700">Oferta: ${s.ofertaPrecio}</div>
                                )}
                                {s.motivoRechazo && s.estado === "RECHAZADA" && (
                                  <div className="text-xs text-red-700 mt-1">
                                    Motivo: {s.motivoRechazo}
                                  </div>
                                )}
                              </div>

                              <div className="flex flex-col gap-2">
                                <button
                                  disabled={respondLoading || s.estado !== "PENDIENTE"}
                                  onClick={() => onAccept(s.id)}
                                  className={`px-3 py-2 rounded-lg text-white font-semibold transition ${
                                    s.estado === "PENDIENTE"
                                      ? "bg-green-600 hover:bg-green-700"
                                      : "bg-gray-300 cursor-not-allowed"
                                  }`}
                                >
                                  Aceptar
                                </button>
                                <button
                                  disabled={respondLoading || s.estado !== "PENDIENTE"}
                                  onClick={() => onReject(s.id)}
                                  className={`px-3 py-2 rounded-lg text-white font-semibold transition ${
                                    s.estado === "PENDIENTE"
                                      ? "bg-red-600 hover:bg-red-700"
                                      : "bg-gray-300 cursor-not-allowed"
                                  }`}
                                >
                                  Rechazar
                                </button>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-600">No tienes solicitudes con ese estado.</p>
                    )}
                  </>
                )}

                {/* Enviadas */}
                {soliSubTab === "enviadas" && (
                  <>
                    <div className="flex items-center gap-2 mb-2">
                      {envFetching && (
                        <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600">
                          Actualizando…
                        </span>
                      )}
                      <span className="text-sm text-gray-500">
                        Total: {filtradasEnviadas.length}
                      </span>
                    </div>

                    {filtradasEnviadas.length ? (
                      <ul className="space-y-3">
                        {filtradasEnviadas.map((s) => (
                          <li key={s.id} className="p-4 rounded-xl border border-gray-200">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-gray-800">
                                    Solicitud #{s.id}
                                  </span>
                                  <span className={`text-xs px-2 py-1 rounded-full ${pillForEstado(s.estado)}`}>
                                    {s.estado}
                                  </span>
                                </div>
                                <div className="text-sm text-gray-600">
                                  Fecha: {new Date(s.fechaSolicitud).toLocaleString()}
                                </div>
                                {s.alojamiento?.titulo && (
                                  <div className="text-sm text-gray-600">
                                    Alojamiento: {s.alojamiento.titulo}
                                  </div>
                                )}
                                <div className="text-sm text-gray-700 mt-1">Mensaje: {s.mensaje}</div>
                                {s.ofertaPrecio != null && (
                                  <div className="text-sm text-gray-700">Oferta: ${s.ofertaPrecio}</div>
                                )}
                                {s.motivoRechazo && s.estado === "RECHAZADA" && (
                                  <div className="text-xs text-red-700 mt-1">
                                    Motivo del rechazo: {s.motivoRechazo}
                                  </div>
                                )}
                              </div>

                              <div className="flex flex-col gap-2">
                                <button
                                  disabled={cancelLoading || s.estado !== "PENDIENTE"}
                                  onClick={() => onCancel(s.id)}
                                  className={`px-3 py-2 rounded-lg font-semibold transition ${
                                    s.estado === "PENDIENTE"
                                      ? "bg-gray-200 text-gray-800 hover:bg-gray-300"
                                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                                  }`}
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-600">No tienes solicitudes con ese estado.</p>
                    )}
                  </>
                )}
              </div>
            )}

            {/* === Perfil === */}
            {activeTab === "perfil" && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="text-center mb-8">
                  <div className="w-24 h-24 bg-gradient-to-r from-purple-600 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-3xl mx-auto mb-4">
                    {miPerfil?.nombre?.charAt(0) || user?.nombre?.charAt(0)?.toUpperCase()}
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    {miPerfil?.nombre || user?.nombre}
                  </h2>
                  <p className="text-gray-600">{miPerfil?.email || user?.email}</p>
                  {miPerfil?.carrera && (
                    <p className="text-purple-600 font-semibold mt-1">
                      {miPerfil.carrera} • Semestre {miPerfil.semestre}
                    </p>
                  )}
                </div>

                {miPerfil?.bio && (
                  <div className="bg-gray-50 p-4 rounded-xl mb-6">
                    <p className="text-gray-700 italic">"{miPerfil.bio}"</p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 p-6 rounded-xl">
                    <h3 className="font-semibold text-gray-800 mb-4">Mis Preferencias</h3>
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
                    <h3 className="font-semibold text-gray-800 mb-4">Mis Intereses</h3>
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
              </div>
            )}
          </main>
        </div>
      </div>

      {/* ===== Modales ===== */}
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
        <UserProfileModal user={selectedUser} onClose={() => setSelectedUser(null)} />
      )}
      {solicitudOpen && (
        <SolicitudModal
          alojamientoId={alojamientoTargetId}
          onClose={closeSolicitud}
          onCreated={handleSolicitudCreated}
        />
      )}
    </div>
  );
};

export default Dashboard;
