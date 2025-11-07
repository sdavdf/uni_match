import React, { useState } from "react";

const OnboardingModal = ({ onFinished, isFinishing = false }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState([]);

  const [perfil, setPerfil] = useState({
    genero: "",
    edad: "",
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
    musica: "",   // ← texto separado por comas ("Rock, Pop")
    deportes: "", // ← texto separado por comas
    hobbies: "",  // ← texto separado por comas
  });

  const steps = [
    { id: 1, title: "👋 Bienvenido", icon: "🎯" },
    { id: 2, title: "⚙️ Preferencias", icon: "🏠" },
    { id: 3, title: "🎭 Intereses", icon: "🤝" },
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
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
      {/* Header con progreso */}
      <div className="p-8 border-b border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Completa tu Perfil</h1>
          <span className="text-sm text-gray-500">Paso {currentStep} de 3</span>
        </div>

        <div className="flex justify-between items-center">
          {steps.map((step, idx) => {
            const isDone = completedSteps.includes(step.id);
            const isActive = currentStep === step.id;
            return (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={[
                      "w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold",
                      isDone
                        ? "bg-green-500 text-white"
                        : isActive
                        ? "bg-purple-600 text-white"
                        : "bg-gray-200 text-gray-500",
                    ].join(" ")}
                  >
                    {isDone ? "✓" : step.icon}
                  </div>
                  <span className="text-sm mt-2 font-medium text-center text-gray-700">
                    {step.title}
                  </span>
                </div>
                {idx < steps.length - 1 && (
                  <div
                    className={[
                      "flex-1 h-1 mx-2",
                      completedSteps.includes(step.id) ? "bg-green-500" : "bg-gray-200",
                    ].join(" ")}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Contenido */}
      <div className="p-8">
        {currentStep === 1 && (
          <StepPerfil value={perfil} onChange={setPerfil} onNext={() => markCompletedAndNext(1)} />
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
    <div>
      <div className="text-center mb-8">
        <div className="text-6xl mb-6">👋</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">¡Bienvenido a UniStay!</h2>
        <p className="text-gray-600 text-lg">
          Completa algunos datos para ayudarte a encontrar compañeros compatibles.
        </p>
      </div>

      <div className="max-w-3xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FieldSelect
            label="Género"
            name="genero"
            value={value.genero}
            onChange={handle}
            options={["Masculino", "Femenino", "Otro", "Prefiero no decir"]}
          />
          <FieldInput
            label="Edad"
            type="number"
            name="edad"
            value={value.edad}
            placeholder="Ej: 22"
            onChange={handle}
          />
          <FieldInput
            label="Carrera"
            name="carrera"
            value={value.carrera}
            placeholder="Ej: Ingeniería Informática"
            onChange={handle}
          />
          <FieldInput
            label="Semestre"
            type="number"
            name="semestre"
            value={value.semestre}
            placeholder="Ej: 6"
            onChange={handle}
          />
        </div>

        <div className="mt-6">
          <FieldTextarea
            label="Breve descripción sobre ti"
            name="bio"
            value={value.bio}
            placeholder="Hobbies, intereses y qué buscas en un compañero…"
            onChange={handle}
          />
        </div>

        <div className="flex justify-end mt-8">
          <button
            onClick={onNext}
            className="bg-gradient-to-r from-purple-600 to-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-600 transition-all duration-300"
          >
            Continuar a Preferencias →
          </button>
        </div>
      </div>
    </div>
  );
};

/* ===== PASO 2: PREFERENCIAS ===== */
const StepPreferencias = ({ value, onChange, onPrev, onNext }) => {
  const handle = (e) => {
    const { name, value: v, type, checked } = e.target;
    onChange((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : v }));
  };

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">⚙️</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Tus Preferencias de Alojamiento</h2>
        <p className="text-gray-600">Esto mejora la calidad de las recomendaciones.</p>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        <FieldSelect
          label="Preferencia de ubicación"
          name="preferenciaUbicacion"
          value={value.preferenciaUbicacion}
          onChange={handle}
          options={[
            "Cerca de la universidad",
            "Zona céntrica",
            "Zona residencial",
            "Cerca de transporte",
          ]}
        />

        <FieldInput
          label="Presupuesto máximo mensual ($)"
          name="presupuestoMax"
          type="number"
          value={value.presupuestoMax}
          placeholder="Ej: 800.00"
          onChange={handle}
        />

        <FieldSelect
          label="Tipo de alojamiento preferido"
          name="tipoAlojamientoPreferido"
          value={value.tipoAlojamientoPreferido}
          onChange={handle}
          options={["Apartamento", "Casa", "Habitación", "Estudio", "Loft"]}
        />

        <FieldInput
          label="Distancia máxima a la universidad (km)"
          name="distanciaMaxima"
          type="number"
          step="0.1"
          value={value.distanciaMaxima}
          placeholder="5.0"
          onChange={handle}
        />

        <FieldInput
          label="Horas de dormir preferidas"
          name="horasDormirPreferidas"
          value={value.horasDormirPreferidas}
          placeholder="22:00 - 07:00"
          onChange={handle}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FieldCheckbox
            label="Dispuesto a compartir habitación"
            name="compartirHabitacion"
            checked={value.compartirHabitacion}
            onChange={handle}
          />
          <FieldCheckbox
            label="Soy fumador"
            name="fumador"
            checked={value.fumador}
            onChange={handle}
          />
          <FieldCheckbox
            label="Mascotas permitidas"
            name="mascotasPermitidas"
            checked={value.mascotasPermitidas}
            onChange={handle}
          />
        </div>

        <div className="flex justify-between mt-8">
          <button
            onClick={onPrev}
            className="px-5 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            ← Volver
          </button>
          <button
            onClick={onNext}
            className="bg-gradient-to-r from-purple-600 to-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-600 transition-all duration-300"
          >
            Continuar a Intereses →
          </button>
        </div>
      </div>
    </div>
  );
};

/* ===== PASO 3: INTERESES ===== */
const StepIntereses = ({ value, onChange, onPrev, onFinish, isFinishing }) => {
  const handle = (e) => {
    const { name, value: v, type, checked } = e.target;
    onChange((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : v }));
  };

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🎭</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Tu Personalidad e Intereses</h2>
        <p className="text-gray-600">Ayúdanos a encontrar compañeros compatibles.</p>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        <FieldSelect
          label="¿Cómo describes tu personalidad?"
          name="personalidad"
          value={value.personalidad}
          onChange={handle}
          options={["Introvertido", "Extrovertido", "Equilibrado"]}
        />
        <FieldSelect
          label="Tu nivel de limpieza"
          name="nivelLimpieza"
          value={value.nivelLimpieza}
          onChange={handle}
          options={["Alto", "Medio", "Bajo"]}
        />
        <FieldSelect
          label="Horario de estudio preferido"
          name="horarioEstudio"
          value={value.horarioEstudio}
          onChange={handle}
          options={["Mañana", "Tarde", "Noche", "Mixto"]}
        />
        <FieldCheckbox
          label="Me gusta organizar/participar en fiestas o reuniones"
          name="fiestas"
          checked={value.fiestas}
          onChange={handle}
        />

        {/* NUEVOS CAMPOS: listas separadas por comas */}
        <FieldInput
          label="Música (separa por comas)"
          name="musica"
          value={value.musica}
          placeholder="Rock, Pop, Electrónica"
          onChange={handle}
        />
        <FieldInput
          label="Deportes (separa por comas)"
          name="deportes"
          value={value.deportes}
          placeholder="Fútbol, Natación"
          onChange={handle}
        />
        <FieldInput
          label="Hobbies (separa por comas)"
          name="hobbies"
          value={value.hobbies}
          placeholder="Programar, Leer, Videojuegos"
          onChange={handle}
        />

        <div className="flex justify-between mt-8">
          <button
            onClick={onPrev}
            className="px-5 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            ← Volver
          </button>
          <button
            onClick={onFinish}
            disabled={isFinishing}
            className="bg-gradient-to-r from-purple-600 to-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-600 transition-all duration-300 disabled:opacity-70"
          >
            {isFinishing ? "Guardando…" : "Finalizar y continuar →"}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ===== Campos reutilizables ===== */
const FieldInput = ({ label, name, value, onChange, type = "text", placeholder, step }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      step={step}
      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
    />
  </div>
);

const FieldTextarea = ({ label, name, value, onChange, rows = 3, placeholder }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
    <textarea
      name={name}
      value={value}
      onChange={onChange}
      rows={rows}
      placeholder={placeholder}
      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-vertical"
    />
  </div>
);

const FieldSelect = ({ label, name, value, onChange, options = [] }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
    >
      <option value="">Seleccionar...</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  </div>
);

const FieldCheckbox = ({ label, name, checked, onChange }) => (
  <label className="flex items-center">
    <input
      type="checkbox"
      name={name}
      checked={checked}
      onChange={onChange}
      className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
    />
    <span className="ml-3 text-gray-700">{label}</span>
  </label>
);

export default OnboardingModal;
