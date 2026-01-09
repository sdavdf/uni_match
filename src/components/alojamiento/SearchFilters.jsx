import React from "react";
import { SlidersHorizontal, Trash2, Check, ArrowUpDown } from "lucide-react";

const SegButton = ({ active, children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-3 py-2 text-sm rounded-lg border transition-all ${
      active
        ? "bg-blue-600 border-blue-600 text-white shadow-sm"
        : "bg-white border-gray-300 text-gray-700 hover:border-blue-500 hover:text-blue-700"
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
    <div className="bg-white rounded-2xl shadow-md p-5 border border-gray-200 space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-semibold text-gray-900">Filtros</h3>
        </div>

        {filters?.orden ? (
          <span className="text-xs px-2 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 flex items-center gap-1">
            <ArrowUpDown className="w-3 h-3" />
            {filters.orden === "precio-asc"
              ? "Precio ↑"
              : filters.orden === "precio-desc"
              ? "Precio ↓"
              : "Más recientes"}
          </span>
        ) : null}
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

        {/* Precio mínimo */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Precio mínimo
          </label>

          <div className="relative">
            <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">$</span>

            <input
              type="number"
              inputMode="numeric"
              placeholder="200"
              value={filters?.precioMin ?? ""}
              onChange={(e) => handleFilterChange("precioMin", e.target.value)}
              className="w-full pl-7 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Precio máximo */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Precio máximo
          </label>

          <div className="relative">
            <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">$</span>

            <input
              type="number"
              inputMode="numeric"
              placeholder="300"
              value={filters?.precioMax ?? ""}
              onChange={(e) => handleFilterChange("precioMax", e.target.value)}
              className="w-full pl-7 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Distancia */}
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
              className="w-full pr-12 pl-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            <span className="absolute inset-y-0 right-3 flex items-center text-gray-400 text-sm">
              km
            </span>
          </div>
        </div>
      </div>

      {/* Orden */}
      <div>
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

          <SegButton active={!filters?.orden} onClick={() => setOrden("")}>
            Ninguno
          </SegButton>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-2 pt-2">
        <button
          className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-1"
          onClick={() => onFiltersChange({ ...filters })}
        >
          <Check className="w-4 h-4" />
          Aplicar
        </button>

        <button
          className="px-4 py-2.5 rounded-lg border text-sm font-semibold hover:bg-gray-50 flex items-center gap-1"
          onClick={() =>
            onFiltersChange({
              precioMin: "",
              precioMax: "",
              distanciaMax: "",
              orden: "",
            })
          }
        >
          <Trash2 className="w-4 h-4 text-red-500" />
          Limpiar
        </button>
      </div>
    </div>
  );
};

export default SearchFilters;
