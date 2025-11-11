// src/store/recomm/recommApi.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const RECO_BASE_URL = import.meta.env.VITE_RECO_URL || 'http://localhost:8000'

export const recommApi = createApi({
  reducerPath: 'recommApi',
  baseQuery: fetchBaseQuery({
    baseUrl: RECO_BASE_URL,
  }),
  tagTypes: ['Recomendaciones'],
  endpoints: (builder) => ({
    /**
     * Obtiene usuarios recomendados desde FastAPI
     * GET /recomendar/{userId}?top_n=12
     *
     * Espera respuesta:
     * {
     *   "usuario_id": 7,
     *   "recomendaciones": [
     *      {"id": 2, "nombre": "...", "similitud": 0.91}, ...
     *   ]
     * }
     */
    getRecomendados: builder.query({
      query: ({ userId, topN = 5 }) => `recomendar/${userId}?top_n=${topN}`,
      transformResponse: (resp) => {
        // Normaliza a lo que espera tu UI
        // (dejamos propiedades extra si tu FastAPI las añade luego)
        const list = Array.isArray(resp?.recomendaciones) ? resp.recomendaciones : []
        return list.map((u) => ({
          id: u.id,
          nombre: u.nombre,
          similitud: typeof u.similitud === 'number' ? Math.round(u.similitud * 100) : u.similitud, // 0.87 -> 87
          carrera: u.carrera ?? null,
          semestre: u.semestre ?? null,
          intereses: u.intereses ?? [],   // p. ej. ['Música','Fútbol']
          fotoPerfil: u.fotoPerfil ?? null,
          totalSeguidores: u.totalSeguidores ?? 0,
          totalSiguiendo: u.totalSiguiendo ?? 0,
        }))
      },
      providesTags: ['Recomendaciones'],
    }),
  }),
})

export const { useGetRecomendadosQuery } = recommApi
