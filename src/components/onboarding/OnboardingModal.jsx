import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUpdateMiPerfilMutation } from '../../store/usuario/usuariosApi'
import { useCreatePreferenciasMutation } from '../../store/preferencia/preferenciasApi'
import { useCreateInteresesMutation } from '../../store/interes/interesesApi'

const OnboardingModal = () => {
  const navigate = useNavigate()
  const [updateMiPerfil] = useUpdateMiPerfilMutation()
  const [createPreferencias] = useCreatePreferenciasMutation()
  const [createIntereses] = useCreateInteresesMutation()
  
  const [currentStep, setCurrentStep] = useState(1)
  const [completedSteps, setCompletedSteps] = useState([])
  const [onboardingData, setOnboardingData] = useState({
    // Datos del paso 1 (perfil básico)
    perfil: {},
    // Datos del paso 2 (preferencias)
    preferencias: {},
    // Datos del paso 3 (intereses)
    intereses: {}
  })

  const steps = [
    {
      id: 1,
      title: "👋 ¡Bienvenido a UniStay!",
      description: "Completa tu perfil para encontrar compañeros de alojamiento compatibles",
      icon: "🎯"
    },
    {
      id: 2, 
      title: "⚙️ Tus Preferencias de Alojamiento",
      description: "Cuéntanos qué buscas en un alojamiento ideal",
      icon: "🏠"
    },
    {
      id: 3,
      title: "🎭 Tus Intereses y Personalidad", 
      description: "Ayúdanos a encontrar compañeros compatibles contigo",
      icon: "🤝"
    }
  ]

  const handleStepComplete = async (stepId, data) => {
    // Guardar datos del paso actual
    setOnboardingData(prev => ({
      ...prev,
      [getStepDataKey(stepId)]: data
    }))

    setCompletedSteps([...completedSteps, stepId])
    
    if (stepId < steps.length) {
      setCurrentStep(stepId + 1)
    } else {
      // Todos los pasos completados - guardar todo en el backend
      await saveAllOnboardingData()
      localStorage.setItem('onboardingCompleted', 'true')
      navigate('/dashboard')
    }
  }

  const getStepDataKey = (stepId) => {
    switch(stepId) {
      case 1: return 'perfil'
      case 2: return 'preferencias' 
      case 3: return 'intereses'
      default: return ''
    }
  }

  const saveAllOnboardingData = async () => {
    try {
      // Guardar perfil básico
      if (onboardingData.perfil) {
        await updateMiPerfil(onboardingData.perfil).unwrap()
      }

      // Guardar preferencias
      if (onboardingData.preferencias) {
        await createPreferencias(onboardingData.preferencias).unwrap()
      }

      // Guardar intereses
      if (onboardingData.intereses) {
        await createIntereses(onboardingData.intereses).unwrap()
      }

      console.log('Onboarding completado y datos guardados')
    } catch (error) {
      console.error('Error guardando datos del onboarding:', error)
    }
  }

  const handleSkip = () => {
    localStorage.setItem('onboardingCompleted', 'true') 
    navigate('/dashboard')
  }

  const getStepComponent = (step) => {
    switch(step) {
      case 1:
        return <WelcomeStep onComplete={(data) => handleStepComplete(1, data)} />
      case 2:
        return <PreferenciasStep onComplete={(data) => handleStepComplete(2, data)} />
      case 3:
        return <InteresesStep onComplete={(data) => handleStepComplete(3, data)} />
      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-8 border-b border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Completa tu Perfil</h1>
            <button 
              onClick={handleSkip}
              className="text-gray-500 hover:text-gray-700 font-semibold"
            >
              Saltar por ahora
            </button>
          </div>
          
          {/* Progress Steps */}
          <div className="flex justify-between items-center">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center flex-1">
                <div className={`flex flex-col items-center ${
                  currentStep >= step.id ? 'text-purple-600' : 'text-gray-400'
                }`}>
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${
                    completedSteps.includes(step.id) 
                      ? 'bg-green-500 text-white' 
                      : currentStep === step.id 
                        ? 'bg-purple-600 text-white' 
                        : 'bg-gray-200'
                  }`}>
                    {completedSteps.includes(step.id) ? '✓' : step.icon}
                  </div>
                  <span className="text-sm mt-2 font-medium text-center">
                    Paso {step.id}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`flex-1 h-1 mx-2 ${
                    completedSteps.includes(step.id + 1) ? 'bg-green-500' : 'bg-gray-200'
                  }`}></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="p-8">
          {getStepComponent(currentStep)}
        </div>
      </div>
    </div>
  )
}

// Paso 1: Bienvenida y perfil básico
const WelcomeStep = ({ onComplete }) => {
  const [formData, setFormData] = useState({
    genero: '',
    edad: '',
    carrera: '',
    semestre: '',
    bio: ''
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onComplete(formData)
  }

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-6xl mb-6">👋</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">¡Bienvenido a UniStay!</h2>
        <p className="text-gray-600 mb-8 text-lg">
          La plataforma donde encontrarás tu alojamiento ideal y compañeros compatibles
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Género
            </label>
            <select
              name="genero"
              value={formData.genero}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">Seleccionar...</option>
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
              <option value="Otro">Otro</option>
              <option value="Prefiero no decir">Prefiero no decir</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Edad
            </label>
            <input
              type="number"
              name="edad"
              value={formData.edad}
              onChange={handleChange}
              placeholder="Ej: 22"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Carrera
            </label>
            <input
              type="text"
              name="carrera"
              value={formData.carrera}
              onChange={handleChange}
              placeholder="Ej: Ingeniería Informática"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Semestre
            </label>
            <input
              type="number"
              name="semestre"
              value={formData.semestre}
              onChange={handleChange}
              placeholder="Ej: 6"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Breve descripción sobre ti
          </label>
          <textarea
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            placeholder="Cuéntanos un poco sobre tus hobbies, intereses, qué buscas en un compañero de alojamiento..."
            rows="3"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-vertical"
          />
        </div>

        <div className="text-center">
          <button
            type="submit"
            className="bg-gradient-to-r from-purple-600 to-blue-500 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-purple-700 hover:to-blue-600 transition-all duration-300"
          >
            Continuar a Preferencias →
          </button>
        </div>
      </form>
    </div>
  )
}

// Paso 2: Preferencias (igual que antes pero guarda en backend)
const PreferenciasStep = ({ onComplete }) => {
  const [formData, setFormData] = useState({
    presupuestoMax: '',
    tipoAlojamientoPreferido: '',
    compartirHabitacion: false,
    distanciaMaxima: 5.0
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onComplete(formData)
  }

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">⚙️</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Tus Preferencias de Alojamiento</h2>
        <p className="text-gray-600">Esto nos ayuda a recomendarte los mejores lugares</p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Presupuesto máximo mensual ($)
            </label>
            <input
              type="number"
              name="presupuestoMax"
              value={formData.presupuestoMax}
              onChange={handleChange}
              placeholder="Ej: 800.00"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de alojamiento preferido
            </label>
            <select
              name="tipoAlojamientoPreferido"
              value={formData.tipoAlojamientoPreferido}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">Selecciona una opción</option>
              <option value="Departamento">Departamento completo</option>
              <option value="Habitacion">Habitación individual</option>
              <option value="Casa">Casa completa</option>
              <option value="Estudio">Estudio</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Distancia máxima a la universidad (km)
            </label>
            <input
              type="number"
              step="0.1"
              name="distanciaMaxima"
              value={formData.distanciaMaxima}
              onChange={handleChange}
              placeholder="5.0"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="compartirHabitacion"
              checked={formData.compartirHabitacion}
              onChange={handleChange}
              className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
            />
            <label className="ml-3 text-gray-700">
              Estoy dispuesto a compartir habitación
            </label>
          </div>
        </div>

        <div className="flex gap-4 justify-end mt-8 pt-6 border-t border-gray-200">
          <button
            type="submit"
            className="bg-gradient-to-r from-purple-600 to-blue-500 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-600 transition-all duration-300"
          >
            Continuar a Intereses →
          </button>
        </div>
      </form>
    </div>
  )
}

// Paso 3: Intereses (igual que antes pero guarda en backend)
const InteresesStep = ({ onComplete }) => {
  const [formData, setFormData] = useState({
    personalidad: '',
    nivelLimpieza: '',
    horarioEstudio: '',
    fiestas: false,
    musica: ['Pop', 'Rock'],
    deportes: ['Fútbol', 'Natación'],
    hobbies: ['Leer', 'Videojuegos']
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onComplete(formData)
  }

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🎭</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Tu Personalidad e Intereses</h2>
        <p className="text-gray-600">Encuentra compañeros de alojamiento compatibles</p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ¿Cómo describes tu personalidad?
            </label>
            <select
              name="personalidad"
              value={formData.personalidad}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">Selecciona una opción</option>
              <option value="Introvertido">Introvertido - Prefiero tranquilidad</option>
              <option value="Extrovertido">Extrovertido - Me gusta socializar</option>
              <option value="Equilibrado">Equilibrado - Un poco de ambos</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tu nivel de limpieza
            </label>
            <select
              name="nivelLimpieza"
              value={formData.nivelLimpieza}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">Selecciona una opción</option>
              <option value="Alto">Muy ordenado y limpio</option>
              <option value="Medio">Ordenado pero flexible</option>
              <option value="Bajo">Relajado con el orden</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Horario de estudio preferido
            </label>
            <select
              name="horarioEstudio"
              value={formData.horarioEstudio}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">Selecciona una opción</option>
              <option value="Mañana">Mañana (6:00 - 12:00)</option>
              <option value="Tarde">Tarde (12:00 - 18:00)</option>
              <option value="Noche">Noche (18:00 - 24:00)</option>
              <option value="Mixto">Mixto - Sin horario fijo</option>
            </select>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="fiestas"
              checked={formData.fiestas}
              onChange={handleChange}
              className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
            />
            <label className="ml-3 text-gray-700">
              Me gusta organizar/participar en fiestas o reuniones
            </label>
          </div>
        </div>

        <div className="flex gap-4 justify-end mt-8 pt-6 border-t border-gray-200">
          <button
            type="submit"
            className="bg-gradient-to-r from-purple-600 to-blue-500 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-600 transition-all duration-300"
          >
            Completar Perfil 🎉
          </button>
        </div>
      </form>
    </div>
  )
}

export default OnboardingModal