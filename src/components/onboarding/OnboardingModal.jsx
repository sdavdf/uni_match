import React, { useState } from "react";
import {
  User,
  Home,
  Heart,
  Check,
  ChevronRight,
  ChevronLeft,
  MapPin,
  DollarSign,
  Clock,
  Briefcase,
  GraduationCap,
  AlignLeft,
  Music,
  Dumbbell,
  Gamepad2,
  Smile,
  Sparkles,
  Building,
  Navigation,
} from "lucide-react";

const OnboardingModal = ({ onFinished, isFinishing = false }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState([]);

  const [perfil, setPerfil] = useState({
    genero: "",
    fechaNacimiento: "",
    carrera: "",
    semestre: "",
    bio: "",
  });

  const [preferencias, setPreferencias] = useState({
    preferenciaUbicacion: "",
    presupuestoMax: "",
    compartirHabitacion: false,
    fumador: false,
    mascotasPermitidas: false,
    horasDormirPreferidas: "",
    distanciaMaxima: 5.0,
    tipoAlojamientoPreferido: "",
  });

  const [intereses, setIntereses] = useState({
    personalidad: "",
    nivelLimpieza: "",
    horarioEstudio: "",
    fiestas: false,
    musica: "",
    deportes: "",
    hobbies: "",
  });

  // Mapeo de pasos a Iconos
  const steps = [
    { id: 1, title: "Bienvenido", icon: User },
    { id: 2, title: "Preferencias", icon: Home },
    { id: 3, title: "Intereses", icon: Heart },
  ];

  const markCompletedAndNext = (stepId) => {
    setCompletedSteps((prev) => Array.from(new Set([...prev, stepId])));
    if (stepId < 3) setCurrentStep(stepId + 1);
  };

  const handleFinish = () => {
    if (typeof onFinished === "function") {
      onFinished({
        perfil,
        preferencias,
        intereses,
      });
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-4xl mx-auto border border-gray-100 font-sans">
      {/* Header con progreso */}
      <div className="bg-gray-50/50 p-8 border-b border-gray-100">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Completa tu Perfil
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Paso {currentStep} de 3
            </p>
          </div>
          {/* Indicador de porcentaje simple */}
          <div className="text-xs font-semibold text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
            {Math.round(((currentStep - 1) / 3) * 100)}% Completado
          </div>
        </div>

        <div className="relative flex justify-between items-center px-4">
          {/* Línea de fondo absoluta */}
          <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-gray-200 -z-10 px-10" />

          {steps.map((step) => {
            const isDone = completedSteps.includes(step.id);
            const isActive = currentStep === step.id;
            const Icon = step.icon;

            return (
              <div
                key={step.id}
                className="flex flex-col items-center bg-gray-50/50 px-2 z-10"
              >
                <div
                  className={`
                    w-12 h-12 rounded-full flex items-center justify-center text-lg transition-all duration-300 shadow-sm border-4
                    ${
                      isDone
                        ? "bg-green-500 border-green-100 text-white"
                        : isActive
                          ? "bg-purple-600 border-purple-100 text-white scale-110 shadow-purple-200"
                          : "bg-white border-gray-100 text-gray-400"
                    }
                  `}
                >
                  {isDone ? <Check size={20} /> : <Icon size={20} />}
                </div>
                <span
                  className={`text-xs mt-3 font-semibold transition-colors duration-300 ${isActive ? "text-purple-700" : "text-gray-500"}`}
                >
                  {step.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Contenido con padding responsive */}
      <div className="p-6 md:p-10 min-h-[500px]">
        {currentStep === 1 && (
          <StepPerfil
            value={perfil}
            onChange={setPerfil}
            onNext={() => markCompletedAndNext(1)}
          />
        )}

        {currentStep === 2 && (
          <StepPreferencias
            value={preferencias}
            onChange={setPreferencias}
            onPrev={() => setCurrentStep(1)}
            onNext={() => markCompletedAndNext(2)}
          />
        )}

        {currentStep === 3 && (
          <StepIntereses
            value={intereses}
            onChange={setIntereses}
            onPrev={() => setCurrentStep(2)}
            onFinish={handleFinish}
            isFinishing={isFinishing}
          />
        )}
      </div>
    </div>
  );
};

/* ===== PASO 1: PERFIL ===== */
const StepPerfil = ({ value, onChange, onNext }) => {
  const handle = (e) => {
    const { name, value: v } = e.target;
    onChange((prev) => ({ ...prev, [name]: v }));
  };

  return (
    <div className="animate-fade-in-up">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 text-purple-600 rounded-full mb-4">
          <Sparkles size={32} />
        </div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          ¡Bienvenido a UniStay!
        </h2>
        <p className="text-gray-500 max-w-md mx-auto">
          Cuéntanos un poco sobre ti. Esta información será visible en tu perfil
          público.
        </p>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FieldSelect
            label="Género"
            name="genero"
            value={value.genero}
            onChange={handle}
            icon={User}
            options={["Masculino", "Femenino", "Otro", "Prefiero no decir"]}
          />
          <FieldInput
            label="Fecha de nacimiento"
            type="date"
            name="fechaNacimiento"
            value={value.fechaNacimiento}
            onChange={handle}
            icon={Clock}
          />

          <FieldInput
            label="Carrera"
            name="carrera"
            value={value.carrera}
            placeholder="Ej: Ingeniería"
            onChange={handle}
            icon={Briefcase}
          />
          <FieldInput
            label="Semestre"
            type="number"
            name="semestre"
            value={value.semestre}
            placeholder="Ej: 6"
            onChange={handle}
            icon={GraduationCap}
          />
        </div>

        <FieldTextarea
          label="Breve descripción sobre ti"
          name="bio"
          value={value.bio}
          placeholder="Hola, soy estudiante de intercambio y busco un lugar tranquilo..."
          onChange={handle}
          icon={AlignLeft}
        />

        <div className="flex justify-end pt-6">
          <ButtonPrimary onClick={onNext}>
            Continuar <ChevronRight size={18} className="ml-2" />
          </ButtonPrimary>
        </div>
      </div>
    </div>
  );
};

/* ===== PASO 2: PREFERENCIAS ===== */
const StepPreferencias = ({ value, onChange, onPrev, onNext }) => {
  const handle = (e) => {
    const { name, value: v, type, checked } = e.target;
    onChange((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : v,
    }));
  };

  return (
    <div className="animate-fade-in-up">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 text-blue-600 rounded-full mb-4">
          <Home size={32} />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Preferencias de Alojamiento
        </h2>
        <p className="text-gray-500">
          Define qué es lo que buscas para tu próximo hogar.
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FieldSelect
            label="Ubicación preferida"
            name="preferenciaUbicacion"
            value={value.preferenciaUbicacion}
            onChange={handle}
            icon={MapPin}
            options={[
              "Cerca de la universidad",
              "Zona céntrica",
              "Zona residencial",
              "Cerca de transporte",
            ]}
          />
          <FieldSelect
            label="Tipo de alojamiento"
            name="tipoAlojamientoPreferido"
            value={value.tipoAlojamientoPreferido}
            onChange={handle}
            icon={Building}
            options={["Apartamento", "Casa", "Habitación", "Estudio", "Loft"]}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FieldInput
            label="Presupuesto máx."
            name="presupuestoMax"
            type="number"
            value={value.presupuestoMax}
            placeholder="800"
            onChange={handle}
            icon={DollarSign}
          />
          <FieldInput
            label="Distancia máx. (km)"
            name="distanciaMaxima"
            type="number"
            step="0.1"
            value={value.distanciaMaxima}
            placeholder="5.0"
            onChange={handle}
            icon={Navigation}
          />
          <FieldInput
            label="Horario sueño"
            name="horasDormirPreferidas"
            value={value.horasDormirPreferidas}
            placeholder="23:00 - 07:00"
            onChange={handle}
            icon={Clock}
          />
        </div>

        <div className="pt-4 pb-2">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Estilo de convivencia
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CardCheckbox
              label="Compartir cuarto"
              name="compartirHabitacion"
              checked={value.compartirHabitacion}
              onChange={handle}
            />
            <CardCheckbox
              label="Soy fumador"
              name="fumador"
              checked={value.fumador}
              onChange={handle}
            />
            <CardCheckbox
              label="Tengo mascota"
              name="mascotasPermitidas"
              checked={value.mascotasPermitidas}
              onChange={handle}
            />
          </div>
        </div>

        <div className="flex justify-between items-center pt-8 border-t border-gray-100">
          <ButtonSecondary onClick={onPrev}>
            <ChevronLeft size={18} className="mr-2" /> Volver
          </ButtonSecondary>
          <ButtonPrimary onClick={onNext}>
            Continuar <ChevronRight size={18} className="ml-2" />
          </ButtonPrimary>
        </div>
      </div>
    </div>
  );
};

/* ===== PASO 3: INTERESES ===== */
const StepIntereses = ({ value, onChange, onPrev, onFinish, isFinishing }) => {
  const handle = (e) => {
    const { name, value: v, type, checked } = e.target;
    onChange((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : v,
    }));
  };

  return (
    <div className="animate-fade-in-up">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-100 text-pink-600 rounded-full mb-4">
          <Heart size={32} />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Personalidad e Intereses
        </h2>
        <p className="text-gray-500">
          Para encontrar el "match" perfecto de roommate.
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FieldSelect
            label="Personalidad"
            name="personalidad"
            value={value.personalidad}
            onChange={handle}
            icon={Smile}
            options={["Introvertido", "Extrovertido", "Equilibrado"]}
          />
          <FieldSelect
            label="Limpieza"
            name="nivelLimpieza"
            value={value.nivelLimpieza}
            onChange={handle}
            icon={Sparkles}
            options={["Alto", "Medio", "Bajo"]}
          />
          <FieldSelect
            label="Horario estudio"
            name="horarioEstudio"
            value={value.horarioEstudio}
            onChange={handle}
            icon={Clock}
            options={["Mañana", "Tarde", "Noche", "Mixto"]}
          />
        </div>

        <div className="pt-2">
          <CardCheckbox
            label="Me gusta organizar fiestas o reuniones sociales en casa"
            name="fiestas"
            checked={value.fiestas}
            onChange={handle}
            fullWidth
          />
        </div>

        {/* Listas */}
        <div className="space-y-4 pt-4">
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">
            Tus gustos
          </h3>
          <FieldInput
            label="Música (separada por comas)"
            name="musica"
            value={value.musica}
            placeholder="Rock, Pop, Indie..."
            onChange={handle}
            icon={Music}
          />
          <FieldInput
            label="Deportes (separada por comas)"
            name="deportes"
            value={value.deportes}
            placeholder="Fútbol, Gym, Running..."
            onChange={handle}
            icon={Dumbbell}
          />
          <FieldInput
            label="Hobbies (separada por comas)"
            name="hobbies"
            value={value.hobbies}
            placeholder="Gaming, Leer, Cocinar..."
            onChange={handle}
            icon={Gamepad2}
          />
        </div>

        <div className="flex justify-between items-center pt-8 border-t border-gray-100">
          <ButtonSecondary onClick={onPrev}>
            <ChevronLeft size={18} className="mr-2" /> Volver
          </ButtonSecondary>
          <ButtonPrimary onClick={onFinish} disabled={isFinishing}>
            {isFinishing ? (
              <>Guardando...</>
            ) : (
              <>
                Finalizar Perfil <Check size={18} className="ml-2" />
              </>
            )}
          </ButtonPrimary>
        </div>
      </div>
    </div>
  );
};

/* ===== Componentes Reutilizables con Estilos Mejorados ===== */

const ButtonPrimary = ({ children, onClick, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="flex items-center bg-gray-900 hover:bg-black text-white px-8 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
  >
    {children}
  </button>
);

const ButtonSecondary = ({ children, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 hover:text-gray-900 transition-colors duration-200"
  >
    {children}
  </button>
);

const FieldInput = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  step,
  icon: Icon,
}) => (
  <div className="group">
    <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-purple-600 transition-colors">
          <Icon size={18} />
        </div>
      )}
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        step={step}
        className={`w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pr-4 ${Icon ? "pl-11" : "pl-4"} text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white transition-all duration-200`}
      />
    </div>
  </div>
);

const FieldTextarea = ({
  label,
  name,
  value,
  onChange,
  rows = 3,
  placeholder,
  icon: Icon,
}) => (
  <div className="group">
    <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute left-4 top-4 text-gray-400 group-focus-within:text-purple-600 transition-colors">
          <Icon size={18} />
        </div>
      )}
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        rows={rows}
        placeholder={placeholder}
        className={`w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pr-4 ${Icon ? "pl-11" : "pl-4"} text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white transition-all duration-200 resize-none`}
      />
    </div>
  </div>
);

const FieldSelect = ({
  label,
  name,
  value,
  onChange,
  options = [],
  icon: Icon,
}) => (
  <div className="group">
    <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-purple-600 transition-colors">
          <Icon size={18} />
        </div>
      )}
      <select
        name={name}
        value={value}
        onChange={onChange}
        className={`w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl py-3 pr-10 ${Icon ? "pl-11" : "pl-4"} text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white transition-all duration-200`}
      >
        <option value="" className="text-gray-400">
          Seleccionar...
        </option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M19 9l-7 7-7-7"
          ></path>
        </svg>
      </div>
    </div>
  </div>
);

// Checkbox rediseñado como una tarjeta seleccionable
const CardCheckbox = ({ label, name, checked, onChange, fullWidth }) => (
  <label
    className={`
        relative flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-200
        ${fullWidth ? "w-full" : ""}
        ${
          checked
            ? "border-purple-500 bg-purple-50/50"
            : "border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50"
        }
    `}
  >
    <div className="flex items-center h-5">
      <div
        className={`
            w-5 h-5 rounded border flex items-center justify-center transition-colors
            ${checked ? "bg-purple-600 border-purple-600" : "bg-white border-gray-300"}
        `}
      >
        {checked && <Check size={12} className="text-white" />}
      </div>
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        className="hidden"
      />
    </div>
    <span
      className={`ml-3 text-sm font-medium ${checked ? "text-purple-900" : "text-gray-700"}`}
    >
      {label}
    </span>
  </label>
);

export default OnboardingModal;
