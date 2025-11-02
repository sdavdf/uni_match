import React, { useState, useEffect } from 'react'
import { 
  useGetPreferenciasQuery, 
  useCreatePreferenciasMutation, 
  useUpdatePreferenciasMutation 
} from '../../store/preferencia/preferenciasApi'

const PreferenciasModal = ({ onClose }) => {
  const { data: preferencias, isLoading: isLoadingQuery, isFetching } = useGetPreferenciasQuery()
  const [createPreferencias, { isLoading: isLoadingCreate }] = useCreatePreferenciasMutation()
  const [updatePreferencias, { isLoading: isLoadingUpdate }] = useUpdatePreferenciasMutation()

  const [formData, setFormData] = useState({
    preferenciaUbicacion: '',
    presupuestoMax: '',
    compartirHabitacion: false,
    fumador: false,
    mascotasPermitidas: false,
    horasDormirPreferidas: '',
    distanciaMaxima: '',
    tipoAlojamientoPreferido: ''
  })

  // Cargar datos existentes cuando el modal se abre
  useEffect(() => {
    if (preferencias) {
      setFormData({
        preferenciaUbicacion: preferencias.preferenciaUbicacion || '',
        presupuestoMax: preferencias.presupuestoMax?.toString?.() ?? '',
        compartirHabitacion: Boolean(preferencias.compartirHabitacion),
        fumador: Boolean(preferencias.fumador),
        mascotasPermitidas: Boolean(preferencias.mascotasPermitidas),
        horasDormirPreferidas: preferencias.horasDormirPreferidas || '',
        distanciaMaxima: preferencias.distanciaMaxima?.toString?.() ?? '',
        tipoAlojamientoPreferido: preferencias.tipoAlojamientoPreferido || ''
      })
    }
  }, [preferencias])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const datosEnvio = {
      ...formData,
      presupuestoMax: parseFloat(formData.presupuestoMax),
      distanciaMaxima: parseFloat(formData.distanciaMaxima)
    }

    try {
      if (preferencias) {
        await updatePreferencias(datosEnvio).unwrap()
      } else {
        await createPreferencias(datosEnvio).unwrap()
      }
      onClose()
    } catch (error) {
      console.error('Error guardando preferencias:', error)
    }
  }

  // Usa isLoadingQuery para el estado global de carga
  const isLoading = isLoadingQuery || isFetching || isLoadingCreate || isLoadingUpdate

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2>⚙️ Mis Preferencias de Alojamiento</h2>
          <button className="close-btn" onClick={onClose} disabled={isLoading}>×</button>
        </div>

        {/* Loader simple mientras obtenemos preferencias */}
        {isLoadingQuery && !preferencias ? (
          <div style={{ padding: 24 }}>Cargando preferencias…</div>
        ) : (
          <form onSubmit={handleSubmit} className="publication-form">
            <div className="form-grid" aria-busy={isLoading}>
              {/* Preferencia de Ubicación */}
              <div className="form-group">
                <label>Preferencia de Ubicación *</label>
                <select
                  name="preferenciaUbicacion"
                  value={formData.preferenciaUbicacion}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                >
                  <option value="">Seleccionar...</option>
                  <option value="Cerca de la universidad">Cerca de la universidad</option>
                  <option value="Zona céntrica">Zona céntrica</option>
                  <option value="Zona residencial">Zona residencial</option>
                  <option value="Cerca de transporte">Cerca de transporte</option>
                </select>
              </div>

              {/* Presupuesto Máximo */}
              <div className="form-group">
                <label>Presupuesto Máximo ($) *</label>
                <input
                  type="number"
                  step="0.01"
                  name="presupuestoMax"
                  value={formData.presupuestoMax}
                  onChange={handleChange}
                  placeholder="800.00"
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Tipo de Alojamiento */}
              <div className="form-group">
                <label>Tipo de Alojamiento Preferido *</label>
                <select
                  name="tipoAlojamientoPreferido"
                  value={formData.tipoAlojamientoPreferido}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                >
                  <option value="">Seleccionar...</option>
                  <option value="Apartamento">Apartamento</option>
                  <option value="Casa">Casa</option>
                  <option value="Habitación">Habitación</option>
                  <option value="Estudio">Estudio</option>
                  <option value="Loft">Loft</option>
                </select>
              </div>

              {/* Distancia Máxima */}
              <div className="form-group">
                <label>Distancia Máxima (km) *</label>
                <input
                  type="number"
                  step="0.1"
                  name="distanciaMaxima"
                  value={formData.distanciaMaxima}
                  onChange={handleChange}
                  placeholder="3.0"
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Horas de Dormir */}
              <div className="form-group">
                <label>Horas de Dormir Preferidas</label>
                <input
                  type="text"
                  name="horasDormirPreferidas"
                  value={formData.horasDormirPreferidas}
                  onChange={handleChange}
                  placeholder="22:00 - 07:00"
                  disabled={isLoading}
                />
              </div>

              {/* Checkboxes */}
              <div className="form-group full-width">
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="compartirHabitacion"
                      checked={formData.compartirHabitacion}
                      onChange={handleChange}
                      disabled={isLoading}
                    />
                    ¿Disponible para compartir habitación?
                  </label>

                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="fumador"
                      checked={formData.fumador}
                      onChange={handleChange}
                      disabled={isLoading}
                    />
                    ¿Fumador?
                  </label>

                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="mascotasPermitidas"
                      checked={formData.mascotasPermitidas}
                      onChange={handleChange}
                      disabled={isLoading}
                    />
                    ¿Mascotas permitidas?
                  </label>
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={onClose} disabled={isLoading}>
                Cancelar
              </button>
              <button type="submit" className="btn-primary" disabled={isLoading}>
                {isLoading ? 'Guardando...' : (preferencias ? 'Actualizar Preferencias' : 'Guardar Preferencias')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default PreferenciasModal
