// src/store/usuario/usuariosApi.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: 'http://localhost:8084/api/',
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('token');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

// (opcional) logging
const baseQuery = async (args, api, extra) => {
  const res = await rawBaseQuery(args, api, extra);
  return res;
};

export const usuariosApi = createApi({
  reducerPath: 'usuariosApi',
  baseQuery,
  tagTypes: ['Usuario', 'Seguidores'],
  endpoints: (builder) => ({
    getMiPerfil: builder.query({
      query: () => 'usuarios/mi-perfil',
      providesTags: ['Usuario'],
    }),
    updateMiPerfil: builder.mutation({
      query: (perfilData) => ({
        url: 'usuarios/mi-perfil',
        method: 'PUT',
        body: perfilData,
      }),
      invalidatesTags: ['Usuario'],
    }),
    setPerfilCompletado: builder.mutation({
      query: (completado) => ({
        url: 'usuarios/mi-perfil/perfil-completado',
        method: 'PATCH',
        body: { completado },
      }),
      invalidatesTags: ['Usuario'],
    }),

    // 🔥 NUEVO: recomendados (autenticado)
    getRecomendados: builder.query({
      query: () => 'usuarios/recomendados',
      providesTags: ['Usuario'],
    }),

    getPerfilUsuario: builder.query({
      query: (usuarioId) => `usuarios/${usuarioId}/perfil`,
      providesTags: ['Usuario'],
    }),
    buscarUsuarios: builder.query({
      query: (nombre) => `usuarios/buscar?nombre=${encodeURIComponent(nombre)}`,
      providesTags: ['Usuario'],
    }),
    getMisEstadisticas: builder.query({
      query: () => 'usuarios/mi-perfil/estadisticas',
      providesTags: ['Usuario'],
    }),

    // Social
    seguirUsuario: builder.mutation({
      query: (usuarioId) => ({ url: `usuarios/${usuarioId}/seguir`, method: 'POST' }),
      invalidatesTags: ['Seguidores', 'Usuario'],
    }),
    dejarSeguirUsuario: builder.mutation({
      query: (usuarioId) => ({ url: `usuarios/${usuarioId}/seguir`, method: 'DELETE' }),
      invalidatesTags: ['Seguidores', 'Usuario'],
    }),
    verificarSigoUsuario: builder.query({
      query: (usuarioId) => `usuarios/${usuarioId}/sigo`,
      providesTags: ['Seguidores'],
    }),
    getSeguidores: builder.query({
      query: (usuarioId) => `usuarios/${usuarioId}/seguidores`,
      providesTags: ['Seguidores'],
    }),
    getSiguiendo: builder.query({
      query: (usuarioId) => `usuarios/${usuarioId}/siguiendo`,
      providesTags: ['Seguidores'],
    }),
  }),
});

export const {
  useGetMiPerfilQuery,
  useUpdateMiPerfilMutation,
  useSetPerfilCompletadoMutation,
  useGetRecomendadosQuery,        // 👈 export nuevo
  useGetPerfilUsuarioQuery,
  useBuscarUsuariosQuery,
  useGetMisEstadisticasQuery,
  useSeguirUsuarioMutation,
  useDejarSeguirUsuarioMutation,
  useVerificarSigoUsuarioQuery,
  useGetSeguidoresQuery,
  useGetSiguiendoQuery,
} = usuariosApi;
