import React, { useState, useEffect } from 'react'
import { 
  useGetInteresesQuery, 
  useCreateInteresesMutation, 
  useUpdateInteresesMutation 
} from '../../store/interes/interesesApi'

const InteresesModal = ({ onClose }) => {
  const { data: intereses } = useGetInteresesQuery()
  const [createIntereses, { isLoading: isLoadingCreate }] = useCreateInteresesMutation()
  const [updateIntereses, { isLoading: isLoadingUpdate }] = useUpdateInteresesMutation()

  const [formData, setFormData] = useState({
    musica: [],
    deportes: [],
    hobbies: [],
    fiestas: false,
    nivelLimpieza: '',
    personalidad: '',
    horarioEstudio: ''
  })

  const [nuevaMusica, setNuevaMusica] = useState('')
  const [nuevoDeporte, setNuevoDeporte] = useState('')
  const [nuevoHobbie, setNuevoHobbie] = useState('')

  // Cargar datos existentes
  useEffect(() => {
    if (intereses) {
      setFormData({
        musica: intereses.musica || [],
        deportes: intereses.deportes || [],
        hobbies: intereses.hobbies || [],
        fiestas: intereses.fiestas || false,
        nivelLimpieza: intereses.nivelLimpieza || '',
        personalidad: intereses.personalidad || '',
        horarioEstudio: intereses.horarioEstudio || ''
      })
    }
  }, [intereses])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  // Funciones para arrays
  const agregarMusica = () => {
    if (nuevaMusica.trim()) {
      setFormData(prev => ({
        ...prev,
        musica: [...prev.musica, nuevaMusica.trim()]
      }))
      setNuevaMusica('')
    }
  }

  const eliminarMusica = (index) => {
    setFormData(prev => ({
      ...prev,
      musica: prev.musica.filter((_, i) => i !== index)
    }))
  }

  const agregarDeporte = () => {
    if (nuevoDeporte.trim()) {
      setFormData(prev => ({
        ...prev,
        deportes: [...prev.deportes, nuevoDeporte.trim()]
      }))
      setNuevoDeporte('')
    }
  }

  const eliminarDeporte = (index) => {
    setFormData(prev => ({
      ...prev,
      deportes: prev.deportes.filter((_, i) => i !== index)
    }))
  }

  const agregarHobbie = () => {
    if (nuevoHobbie.trim()) {
      setFormData(prev => ({
        ...prev,
        hobbies: [...prev.hobbies, nuevoHobbie.trim()]
      }))
      setNuevoHobbie('')
    }
  }

  const eliminarHobbie = (index) => {
    setFormData(prev => ({
      ...prev,
      hobbies: prev.hobbies.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      if (intereses) {
        await updateIntereses(formData).unwrap()
      } else {
        await createIntereses(formData).unwrap()
      }
      onClose()
    } catch (error) {
      console.error('Error guardando intereses:', error)
    }
  }

  const isLoading = isLoadingCreate || isLoadingUpdate

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2>🎭 Mis Intereses y Personalidad</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="publication-form">
          <div className="form-grid">
            {/* Música */}
            <div className="form-group">
              <label>Gustos Musicales</label>
              <div className="array-input">
                <div className="input-with-button">
                  <input
                    type="text"
                    value={nuevaMusica}
                    onChange={(e) => setNuevaMusica(e.target.value)}
                    placeholder="Ej: Rock, Pop, Electrónica"
                    className="array-input-field"
                  />
                  <button type="button" onClick={agregarMusica} className="btn-add">+</button>
                </div>
                <div className="array-items">
                  {formData.musica.map((genero, index) => (
                    <div key={index} className="array-item">
                      <span>{genero}</span>
                      <button type="button" onClick={() => eliminarMusica(index)} className="btn-remove">×</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Deportes */}
            <div className="form-group">
              <label>Deportes</label>
              <div className="array-input">
                <div className="input-with-button">
                  <input
                    type="text"
                    value={nuevoDeporte}
                    onChange={(e) => setNuevoDeporte(e.target.value)}
                    placeholder="Ej: Fútbol, Natación"
                    className="array-input-field"
                  />
                  <button type="button" onClick={agregarDeporte} className="btn-add">+</button>
                </div>
                <div className="array-items">
                  {formData.deportes.map((deporte, index) => (
                    <div key={index} className="array-item">
                      <span>{deporte}</span>
                      <button type="button" onClick={() => eliminarDeporte(index)} className="btn-remove">×</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Hobbies */}
            <div className="form-group">
              <label>Hobbies</label>
              <div className="array-input">
                <div className="input-with-button">
                  <input
                    type="text"
                    value={nuevoHobbie}
                    onChange={(e) => setNuevoHobbie(e.target.value)}
                    placeholder="Ej: Programar, Leer, Videojuegos"
                    className="array-input-field"
                  />
                  <button type="button" onClick={agregarHobbie} className="btn-add">+</button>
                </div>
                <div className="array-items">
                  {formData.hobbies.map((hobbie, index) => (
                    <div key={index} className="array-item">
                      <span>{hobbie}</span>
                      <button type="button" onClick={() => eliminarHobbie(index)} className="btn-remove">×</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Personalidad */}
            <div className="form-group">
              <label>Personalidad</label>
              <select
                name="personalidad"
                value={formData.personalidad}
                onChange={handleChange}
              >
                <option value="">Seleccionar...</option>
                <option value="Introvertido">Introvertido</option>
                <option value="Extrovertido">Extrovertido</option>
                <option value="Ambivertido">Ambivertido</option>
              </select>
            </div>

            {/* Nivel de Limpieza */}
            <div className="form-group">
              <label>Nivel de Limpieza</label>
              <select
                name="nivelLimpieza"
                value={formData.nivelLimpieza}
                onChange={handleChange}
              >
                <option value="">Seleccionar...</option>
                <option value="Alto">Alto</option>
                <option value="Medio">Medio</option>
                <option value="Bajo">Bajo</option>
              </select>
            </div>

            {/* Horario de Estudio */}
            <div className="form-group">
              <label>Horario de Estudio</label>
              <select
                name="horarioEstudio"
                value={formData.horarioEstudio}
                onChange={handleChange}
              >
                <option value="">Seleccionar...</option>
                <option value="Mañana">Mañana</option>
                <option value="Tarde">Tarde</option>
                <option value="Noche">Noche</option>
                <option value="Mixto">Mixto</option>
              </select>
            </div>

            {/* Fiestas */}
            <div className="form-group full-width">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="fiestas"
                  checked={formData.fiestas}
                  onChange={handleChange}
                />
                ¿Te gustan las fiestas?
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={isLoading}>
              {isLoading ? 'Guardando...' : (intereses ? 'Actualizar Intereses' : 'Guardar Intereses')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default InteresesModal