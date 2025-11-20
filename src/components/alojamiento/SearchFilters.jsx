// src/components/alojamiento/SearchFilters.jsx
import React from "react";

const SegButton = ({ active, children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
      active
        ? "bg-purple-600 border-purple-600 text-white"
        : "bg-white border-gray-300 text-gray-700 hover:border-purple-400 hover:text-purple-700"
    }`}
  >
    {children}
  </button>
);

const SearchFilters = ({ filters, onFiltersChange }) => {
  const handleFilterChange = (key, value) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  };

  const setOrden = (orden) => handleFilterChange("orden", orden);

  return (
    <div className="bg-white rounded-2xl shadow-sm p-5 border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900">🔍 Filtros</h3>
        {/* Estado visual del orden actual (opcional) */}
        {filters?.orden ? (
          <span className="text-xs px-2 py-1 rounded-full bg-gray-50 border border-gray-200 text-gray-600">
            {filters.orden === "precio-asc"
              ? "Precio ↑"
              : filters.orden === "precio-desc"
              ? "Precio ↓"
              : "Más recientes"}
          </span>
        ) : null}
      </div>

      {/* Rango de precio + distancia: layout compacto */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Precio mínimo */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Precio mínimo
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 select-none">
              $
            </span>
            <input
              type="number"
              inputMode="numeric"
              placeholder="200"
              value={filters?.precioMin ?? ""}
              onChange={(e) => handleFilterChange("precioMin", e.target.value)}
              className="w-full pl-7 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Precio máximo */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Precio máximo
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 select-none">
              $
            </span>
            <input
              type="number"
              inputMode="numeric"
              placeholder="300"
              value={filters?.precioMax ?? ""}
              onChange={(e) => handleFilterChange("precioMax", e.target.value)}
              className="w-full pl-7 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Distancia máxima */}
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Distancia máxima
          </label>
          <div className="relative">
            <input
              type="number"
              step="0.1"
              inputMode="decimal"
              placeholder="20.0"
              value={filters?.distanciaMax ?? ""}
              onChange={(e) => handleFilterChange("distanciaMax", e.target.value)}
              className="w-full pr-12 pl-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <span className="absolute inset-y-0 right-3 flex items-center text-gray-400 select-none text-sm">
              km
            </span>
          </div>
        </div>
      </div>

      {/* Orden: segmented control (en lugar de select) */}
      <div className="mt-4">
        <label className="block text-xs font-medium text-gray-600 mb-2">
          Ordenar por
        </label>
        <div className="flex flex-wrap gap-2">
          <SegButton
            active={filters?.orden === "precio-asc"}
            onClick={() => setOrden("precio-asc")}
          >
            Precio ↑
          </SegButton>
          <SegButton
            active={filters?.orden === "precio-desc"}
            onClick={() => setOrden("precio-desc")}
          >
            Precio ↓
          </SegButton>
          <SegButton
            active={filters?.orden === "recientes"}
            onClick={() => setOrden("recientes")}
          >
            Más recientes
          </SegButton>
          <SegButton
            active={!filters?.orden}
            onClick={() => setOrden("")}
          >
            Ninguno
          </SegButton>
        </div>
      </div>

      {/* Acciones */}
      <div className="mt-5 flex gap-2">
        <button
          className="flex-1 bg-gradient-to-r from-purple-600 to-blue-500 text-white py-2.5 rounded-lg text-sm font-semibold hover:from-purple-700 hover:to-blue-600 transition-all"
          onClick={() => onFiltersChange({ ...filters })}
        >
          Aplicar
        </button>
        <button
          className="px-4 py-2.5 rounded-lg border text-sm font-semibold hover:bg-gray-50"
          onClick={() =>
            onFiltersChange({
              precioMin: "",
              precioMax: "",
              distanciaMax: "",
              orden: "",
            })
          }
        >
          Limpiar
        </button>
      </div>
    </div>
  );
};

export default SearchFilters;
