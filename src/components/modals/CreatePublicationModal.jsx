import React, { useState } from 'react'
import { useCreateAlojamientoMutation } from '../../store/alojamiento/alojamientoApi'

const CreatePublicationModal = ({ onClose }) => {
  const [createAlojamiento, { isLoading }] = useCreateAlojamientoMutation()
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    distancia: '',
    habitaciones: '',
    disponibilidad: 'Disponible',
    calificacion: '',
    direccion: '',
    longitud: '',
    fotos: [''],
    caracteristicas: []
  })

  const [nuevaFoto, setNuevaFoto] = useState('')
  const [nuevaCaracteristica, setNuevaCaracteristica] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const agregarFoto = () => {
    if (nuevaFoto.trim()) {
      setFormData({
        ...formData,
        fotos: [...formData.fotos, nuevaFoto.trim()]
      })
      setNuevaFoto('')
    }
  }

  const eliminarFoto = (index) => {
    const nuevasFotos = formData.fotos.filter((_, i) => i !== index)
    setFormData({
      ...formData,
      fotos: nuevasFotos
    })
  }

  const agregarCaracteristica = () => {
    if (nuevaCaracteristica.trim()) {
      setFormData({
        ...formData,
        caracteristicas: [...formData.caracteristicas, nuevaCaracteristica.trim()]
      })
      setNuevaCaracteristica('')
    }
  }

  const eliminarCaracteristica = (index) => {
    const nuevasCaracteristicas = formData.caracteristicas.filter((_, i) => i !== index)
    setFormData({
      ...formData,
      caracteristicas: nuevasCaracteristicas
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const datosEnvio = {
      ...formData,
      precio: parseFloat(formData.precio),
      distancia: parseFloat(formData.distancia),
      habitaciones: parseInt(formData.habitaciones),
      calificacion: formData.calificacion ? parseFloat(formData.calificacion) : 0,
      fotos: formData.fotos.filter(foto => foto.trim() !== ''),
      caracteristicas: formData.caracteristicas
    }

    try {
      await createAlojamiento(datosEnvio).unwrap()
      onClose()
    } catch (error) {
      console.error('Error creando publicación:', error)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-2xl font-bold text-gray-800">🏠 Publicar Alojamiento</h2>
          <button 
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Nombre */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Nombre del alojamiento *</label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Ej: Departamento céntrico cerca de la universidad"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                required
              />
            </div>

            {/* Descripción */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Descripción *</label>
              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                placeholder="Describe tu alojamiento, servicios incluidos, reglas, etc."
                rows="4"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-vertical"
                required
              />
            </div>

            {/* Precio */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Precio mensual ($) *</label>
              <input
                type="number"
                step="0.01"
                name="precio"
                value={formData.precio}
                onChange={handleChange}
                placeholder="100.00"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                required
              />
            </div>

            {/* Distancia */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Distancia a universidad (km) *</label>
              <input
                type="number"
                step="0.1"
                name="distancia"
                value={formData.distancia}
                onChange={handleChange}
                placeholder="1.5"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                required
              />
            </div>

            {/* Habitaciones */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Habitaciones *</label>
              <input
                type="number"
                name="habitaciones"
                value={formData.habitaciones}
                onChange={handleChange}
                placeholder="1"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                required
              />
            </div>

            {/* Disponibilidad */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Disponibilidad *</label>
              <select
                name="disponibilidad"
                value={formData.disponibilidad}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                required
              >
                <option value="Disponible">Disponible</option>
                <option value="Ocupado">Ocupado</option>
                <option value="Próximamente">Próximamente</option>
              </select>
            </div>

            {/* Calificación */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Calificación (0-5)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                name="calificacion"
                value={formData.calificacion}
                onChange={handleChange}
                placeholder="4.5"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* Dirección */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Dirección completa *</label>
              <input
                type="text"
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                placeholder="Ej: Av. Principal #123, Ciudad Universitaria"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                required
              />
            </div>

            {/* Longitud */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Longitud (coordenada)</label>
              <input
                type="text"
                name="longitud"
                value={formData.longitud}
                onChange={handleChange}
                placeholder="-77.028240"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* Fotos */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Fotos</label>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={nuevaFoto}
                    onChange={(e) => setNuevaFoto(e.target.value)}
                    placeholder="URL de la foto"
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  <button 
                    type="button" 
                    onClick={agregarFoto}
                    className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition-colors"
                  >
                    +
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.fotos.map((foto, index) => (
                    foto && (
                      <div key={index} className="bg-gray-100 px-3 py-2 rounded-lg flex items-center gap-2">
                        <span className="text-sm text-gray-700">{foto}</span>
                        <button 
                          type="button" 
                          onClick={() => eliminarFoto(index)}
                          className="text-red-500 hover:text-red-700 font-bold"
                        >
                          ×
                        </button>
                      </div>
                    )
                  ))}
                </div>
              </div>
            </div>

            {/* Características */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Características</label>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={nuevaCaracteristica}
                    onChange={(e) => setNuevaCaracteristica(e.target.value)}
                    placeholder="Ej: Wifi, Cocina, Aire acondicionado"
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  <button 
                    type="button" 
                    onClick={agregarCaracteristica}
                    className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition-colors"
                  >
                    +
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.caracteristicas.map((caracteristica, index) => (
                    <div key={index} className="bg-gray-100 px-3 py-2 rounded-lg flex items-center gap-2">
                      <span className="text-sm text-gray-700">{caracteristica}</span>
                      <button 
                        type="button" 
                        onClick={() => eliminarCaracteristica(index)}
                        className="text-red-500 hover:text-red-700 font-bold"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 justify-end pt-6 border-t border-gray-200">
            <button 
              type="button" 
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              onClick={onClose}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-500 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-blue-600 transition-all duration-300 disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? 'Publicando...' : 'Publicar Alojamiento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreatePublicationModal