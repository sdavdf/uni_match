import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseQuery = fetchBaseQuery({
  baseUrl: 'http://localhost:8084/api/',
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('token')
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    return headers
  }
})

export const usuariosApi = createApi({
  reducerPath: 'usuariosApi',
  baseQuery,
  tagTypes: ['Usuario', 'Seguidores'],
  endpoints: (builder) => ({
    // 1. Obtener MI perfil completo
    getMiPerfil: builder.query({
      query: () => 'usuarios/mi-perfil',
      providesTags: ['Usuario']
    }),

    // 2. Actualizar MI perfil
    updateMiPerfil: builder.mutation({
      query: (perfilData) => ({
        url: 'usuarios/mi-perfil',
        method: 'PUT',
        body: perfilData
      }),
      invalidatesTags: ['Usuario']
    }),

    // 3. Ver perfil público de otro usuario
    getPerfilUsuario: builder.query({
      query: (usuarioId) => `usuarios/${usuarioId}/perfil`,
      providesTags: ['Usuario']
    }),

    // 4. Buscar usuarios por nombre
    buscarUsuarios: builder.query({
      query: (nombre) => `usuarios/buscar?nombre=${nombre}`,
      providesTags: ['Usuario']
    }),

    // 5. Obtener estadísticas de mi perfil
    getMisEstadisticas: builder.query({
      query: () => 'usuarios/mi-perfil/estadisticas',
      providesTags: ['Usuario']
    }),

    // 9. Seguir a un usuario
    seguirUsuario: builder.mutation({
      query: (usuarioId) => ({
        url: `usuarios/${usuarioId}/seguir`,
        method: 'POST'
      }),
      invalidatesTags: ['Seguidores', 'Usuario']
    }),

    // 10. Dejar de seguir a un usuario
    dejarSeguirUsuario: builder.mutation({
      query: (usuarioId) => ({
        url: `usuarios/${usuarioId}/seguir`,
        method: 'DELETE'
      }),
      invalidatesTags: ['Seguidores', 'Usuario']
    }),

    // 11. Verificar si sigo a un usuario
    verificarSigoUsuario: builder.query({
      query: (usuarioId) => `usuarios/${usuarioId}/sigo`,
      providesTags: ['Seguidores']
    }),

    // 12. Ver seguidores de un usuario
    getSeguidores: builder.query({
      query: (usuarioId) => `usuarios/${usuarioId}/seguidores`,
      providesTags: ['Seguidores']
    }),

    // 13. Ver usuarios que sigue un usuario
    getSiguiendo: builder.query({
      query: (usuarioId) => `usuarios/${usuarioId}/siguiendo`,
      providesTags: ['Seguidores']
    })
  })
})

export const {
  useGetMiPerfilQuery,
  useUpdateMiPerfilMutation,
  useGetPerfilUsuarioQuery,
  useBuscarUsuariosQuery,
  useGetMisEstadisticasQuery,
  useSeguirUsuarioMutation,
  useDejarSeguirUsuarioMutation,
  useVerificarSigoUsuarioQuery,
  useGetSeguidoresQuery,
  useGetSiguiendoQuery
} = usuariosApi