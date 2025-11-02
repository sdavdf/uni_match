import React from 'react'

const SearchFilters = ({ filters, onFiltersChange }) => {
  const handleFilterChange = (key, value) => {
    onFiltersChange({
      ...filters,
      [key]: value
    })
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">🔍 Filtros de Búsqueda</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Precio Mínimo</label>
          <input
            type="number"
            placeholder="Ej: 500"
            value={filters.precioMin}
            onChange={(e) => handleFilterChange('precioMin', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Precio Máximo</label>
          <input
            type="number"
            placeholder="Ej: 1000"
            value={filters.precioMax}
            onChange={(e) => handleFilterChange('precioMax', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Distancia Máxima (km)</label>
          <input
            type="number"
            step="0.1"
            placeholder="Ej: 2.0"
            value={filters.distanciaMax}
            onChange={(e) => handleFilterChange('distanciaMax', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        
        <button 
          className="w-full bg-gradient-to-r from-purple-600 to-blue-500 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-600 transition-all duration-300"
          onClick={() => onFiltersChange(filters)}
        >
          Aplicar Filtros
        </button>
      </div>
    </div>
  )
}

export default SearchFilters