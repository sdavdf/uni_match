// src/pages/OnboardingPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import OnboardingModal from "../components/onboarding/OnboardingModal";
import { useDispatch } from "react-redux";

import {
  useUpdateMiPerfilMutation,
  useSetPerfilCompletadoMutation,
  usuariosApi,
} from "../store/usuario/usuariosApi";

import {
  useCreatePreferenciasMutation,
  useUpdatePreferenciasMutation,
} from "../store/preferencia/preferenciasApi";

import {
  useCreateInteresesMutation,
  useUpdateInteresesMutation,
} from "../store/interes/interesesApi";

const OnboardingPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [upPerfil] = useUpdateMiPerfilMutation();
  const [setCompletado] = useSetPerfilCompletadoMutation();

  const [createPrefs] = useCreatePreferenciasMutation();
  const [updatePrefs] = useUpdatePreferenciasMutation();

  const [createInts] = useCreateInteresesMutation();
  const [updateInts] = useUpdateInteresesMutation();

  const [saving, setSaving] = useState(false);

  const tryPostThenPut = async (postFn, putFn, payload) => {
    try {
      await postFn(payload).unwrap();
    } catch (err) {
      const st = err?.status || err?.originalStatus;
      if ([400, 409, 422].includes(st)) {
        await putFn(payload).unwrap();
      } else {
        throw err;
      }
    }
  };

  const handleFinished = async ({ perfil, preferencias, intereses }) => {
    setSaving(true);
    try {
      // 1) PERFIL
      await upPerfil({
        genero: (perfil.genero || "").trim(),
        edad: perfil.edad ? Number(perfil.edad) : null,
        carrera: (perfil.carrera || "").trim(),
        semestre: perfil.semestre ? Number(perfil.semestre) : null,
        bio: (perfil.bio || "").trim(),
      }).unwrap();

      // 2) PREFERENCIAS
      await tryPostThenPut(createPrefs, updatePrefs, {
        preferenciaUbicacion: (preferencias.preferenciaUbicacion || "").trim(),
        presupuestoMax: preferencias.presupuestoMax
          ? Number(preferencias.presupuestoMax)
          : null,
        compartirHabitacion: !!preferencias.compartirHabitacion,
        fumador: !!preferencias.fumador,
        mascotasPermitidas: !!preferencias.mascotasPermitidas,
        horasDormirPreferidas: (
          preferencias.horasDormirPreferidas || ""
        ).trim(),
        distanciaMaxima: preferencias.distanciaMaxima
          ? Number(preferencias.distanciaMaxima)
          : null,
        tipoAlojamientoPreferido: (
          preferencias.tipoAlojamientoPreferido || ""
        ).trim(),
      });

      // 3) INTERESES
      const toArray = (v) =>
        Array.isArray(v)
          ? v
          : v
          ? String(v)
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : [];
      await tryPostThenPut(createInts, updateInts, {
        musica: toArray(intereses.musica),
        deportes: toArray(intereses.deportes),
        hobbies: toArray(intereses.hobbies),
        fiestas: !!intereses.fiestas,
        nivelLimpieza: (intereses.nivelLimpieza || "").trim(),
        personalidad: (intereses.personalidad || "").trim(),
        horarioEstudio: (intereses.horarioEstudio || "").trim(),
      });

      // 4) Backend: marcar completado
      await setCompletado(true).unwrap();

      // 5) Front: sincronizar inmediato y avisar a los guards
      localStorage.setItem("perfilCompletado", "true");
      localStorage.setItem("onboardingCompleted", "true");
      window.dispatchEvent(new Event("onboarding:completed"));

      // 6) Refrescar cache de perfil (opcional)
      dispatch(usuariosApi.util.invalidateTags(["Usuario"]));

      // 7) A dashboard
      navigate("/dashboard", { replace: true });
    } catch (e) {
      console.error("Error completando onboarding:", e);
      alert(
        e?.data?.message ||
          e?.data?.error ||
          e?.message ||
          "No se pudo completar el onboarding."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <OnboardingModal onFinished={handleFinished} isFinishing={saving} />
      </div>
    </div>
  );
};

export default OnboardingPage;
