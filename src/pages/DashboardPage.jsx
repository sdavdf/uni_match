import React, { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import {
  useGetAlojamientosQuery,
  useGetMisPublicacionesQuery,
} from "../store/alojamiento/alojamientoApi";
import { 
  useGetMiPerfilQuery,
  useGetMisEstadisticasQuery,
  useBuscarUsuariosQuery 
} from "../store/usuario/usuariosApi";
import SearchFilters from "../components/alojamiento/SearchFilters";
import AlojamientoCard from "../components/alojamiento/AlojamientoCard";
import CreatePublicationModal from "../components/modals/CreatePublicationModal";
import PreferenciasModal from "../components/modals/PreferenciasModal";
import InteresesModal from "../components/modals/InteresesModal";
import OnboardingModal from "../components/onboarding/OnboardingModal";
import UserProfileCard from "../components/social/UserProfileCard";
import UserProfileModal from "../components/social/UserProfileModal";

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
  const [searchTerm, setSearchTerm] = useState("");

  // Verificar onboarding
  useEffect(() => {
    const onboardingCompleted = localStorage.getItem('onboardingCompleted');
    if (!onboardingCompleted) {
      setShowOnboarding(true);
    }
  }, []);

  // Queries del backend
  const { data: miPerfil } = useGetMiPerfilQuery();
  const { data: estadisticas } = useGetMisEstadisticasQuery();
  const { data: usuariosBuscados } = useBuscarUsuariosQuery(searchTerm, {
    skip: !searchTerm
  });

  const {
    data: alojamientos,
    isLoading,
    error,
  } = useGetAlojamientosQuery(filters);
  const { data: misPublicaciones } = useGetMisPublicacionesQuery();

  // Datos quemados para recomendaciones (temporal)
  const compañerosCompatibles = [
    {
      id: 1,
      nombre: "Ana García",
      edad: 22,
      universidad: "Universidad Central",
      carrera: "Ingeniería de Sistemas",
      compatibilidad: 92,
      intereses: ["Música", "Deportes", "Lectura"],
      fotoPerfil: "👩‍🎓",
      seguidores: 45,
      siguiendo: 23
    },
    {
      id: 2,
      nombre: "Carlos López", 
      edad: 23,
      universidad: "Politécnico",
      carrera: "Ingeniería Informática",
      compatibilidad: 87,
      intereses: ["Videojuegos", "Tecnología", "Fútbol"],
      fotoPerfil: "👨‍💻",
      seguidores: 32,
      siguiendo: 18
    },
    {
      id: 3,
      nombre: "María Rodríguez",
      edad: 21, 
      universidad: "Universidad del Norte",
      carrera: "Diseño Gráfico",
      compatibilidad: 95,
      intereses: ["Arte", "Cine", "Yoga"],
      fotoPerfil: "👩‍🎨",
      seguidores: 67,
      siguiendo: 34
    }
  ];

  const handleUserClick = (usuario) => {
    setSelectedUser(usuario);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo y Tabs */}
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-bold text-purple-600">UniStay</h1>
              
              <nav className="hidden md:flex space-x-1 ml-8">
                <button
                  className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                    activeTab === "marketplace" 
                      ? "bg-purple-100 text-purple-600" 
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                  onClick={() => setActiveTab("marketplace")}
                >
                  🏠 Marketplace
                </button>
                <button
                  className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                    activeTab === "compañeros" 
                      ? "bg-purple-100 text-purple-600" 
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                  onClick={() => setActiveTab("compañeros")}
                >
                  🤝 Compañeros
                </button>
                <button
                  className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                    activeTab === "perfil" 
                      ? "bg-purple-100 text-purple-600" 
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                  onClick={() => setActiveTab("perfil")}
                >
                  👤 Mi Perfil
                </button>
              </nav>
            </div>

            {/* Search Bar y User Menu */}
            <div className="flex items-center space-x-4">
              {/* Search Bar (solo en pestaña compañeros) */}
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
                  {miPerfil?.nombre?.charAt(0) || user?.nombre?.charAt(0).toUpperCase()}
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
            <button
              className={`px-3 py-2 rounded-lg font-semibold text-sm whitespace-nowrap ${
                activeTab === "marketplace" 
                  ? "bg-purple-100 text-purple-600" 
                  : "text-gray-600 hover:bg-gray-100"
              }`}
              onClick={() => setActiveTab("marketplace")}
            >
              🏠 Marketplace
            </button>
            <button
              className={`px-3 py-2 rounded-lg font-semibold text-sm whitespace-nowrap ${
                activeTab === "compañeros" 
                  ? "bg-purple-100 text-purple-600" 
                  : "text-gray-600 hover:bg-gray-100"
              }`}
              onClick={() => setActiveTab("compañeros")}
            >
              🤝 Compañeros
            </button>
            <button
              className={`px-3 py-2 rounded-lg font-semibold text-sm whitespace-nowrap ${
                activeTab === "perfil" 
                  ? "bg-purple-100 text-purple-600" 
                  : "text-gray-600 hover:bg-gray-100"
              }`}
              onClick={() => setActiveTab("perfil")}
            >
              👤 Perfil
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* User Quick Info */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {miPerfil?.nombre?.charAt(0) || user?.nombre?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{miPerfil?.nombre || user?.nombre}</h3>
                    <p className="text-gray-600 text-sm">{miPerfil?.carrera || "Estudiante"}</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Seguidores</span>
                    <span className="font-semibold text-purple-600">
                      {estadisticas?.seguidores || "0"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Siguiendo</span>
                    <span className="font-semibold">
                      {estadisticas?.siguiendo || "0"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Publicaciones</span>
                    <span className="font-semibold">
                      {misPublicaciones?.length || "0"}
                    </span>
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

              {/* Community Stats */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Comunidad UniStay</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Estudiantes</span>
                    <span className="font-semibold text-purple-600">1,247</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Alojamientos</span>
                    <span className="font-semibold text-purple-600">356</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Emparejamientos</span>
                    <span className="font-semibold text-purple-600">892</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Content Area */}
          <main className="lg:col-span-3">
            {/* MARKETPLACE TAB */}
            {activeTab === "marketplace" && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">🏠 Marketplace</h2>
                  <SearchFilters filters={filters} onFiltersChange={setFilters} />
                </div>

                {/* Content para alojamientos */}
                {isLoading ? (
                  <div className="text-center py-12">
                    <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Buscando alojamientos...</p>
                  </div>
                ) : error ? (
                  <div className="text-center py-12">
                    <p className="text-red-600">Error al cargar los alojamientos</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {alojamientos?.map((alojamiento) => (
                      <AlojamientoCard
                        key={alojamiento.id}
                        alojamiento={alojamiento}
                        isOwner={false}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* COMPAÑEROS TAB */}
            {activeTab === "compañeros" && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">🤝 Compañeros Compatibles</h2>
                  <p className="text-gray-600">Personas con intereses similares a los tuyos</p>
                </div>

                {/* Resultados de búsqueda o recomendaciones */}
                {searchTerm ? (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Resultados para "{searchTerm}"
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {usuariosBuscados?.map((usuario) => (
                        <UserProfileCard 
                          key={usuario.id} 
                          user={usuario} 
                          onUserClick={handleUserClick}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Recomendados para ti
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {compañerosCompatibles.map((compañero) => (
                        <UserProfileCard 
                          key={compañero.id} 
                          user={compañero} 
                          onUserClick={handleUserClick}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* PERFIL TAB */}
            {activeTab === "perfil" && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="text-center mb-8">
                  <div className="w-24 h-24 bg-gradient-to-r from-purple-600 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-3xl mx-auto mb-4">
                    {miPerfil?.nombre?.charAt(0) || user?.nombre?.charAt(0).toUpperCase()}
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">{miPerfil?.nombre || user?.nombre}</h2>
                  <p className="text-gray-600">{miPerfil?.email || user?.email}</p>
                  {miPerfil?.carrera && (
                    <p className="text-purple-600 font-semibold mt-1">
                      {miPerfil.carrera} • Semestre {miPerfil.semestre}
                    </p>
                  )}
                </div>

                {/* Bio */}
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

      {/* Modales */}
      {showCreateModal && (
        <CreatePublicationModal onClose={() => setShowCreateModal(false)} />
      )}
      {showPreferenciasModal && (
        <PreferenciasModal onClose={() => setShowPreferenciasModal(false)} />
      )}
      {showInteresesModal && (
        <InteresesModal onClose={() => setShowInteresesModal(false)} />
      )}
      {showOnboarding && (
        <OnboardingModal />
      )}
      {selectedUser && (
        <UserProfileModal 
          user={selectedUser} 
          onClose={() => setSelectedUser(null)} 
        />
      )}
    </div>
  );
};

export default Dashboard;