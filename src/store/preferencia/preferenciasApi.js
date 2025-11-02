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

export const preferenciasApi = createApi({
  reducerPath: 'preferenciasApi',
  baseQuery,
  tagTypes: ['Preferencias'],
  endpoints: (builder) => ({
    // Obtener preferencias
    getPreferencias: builder.query({
      query: () => 'preferencias/mi-perfil',
      providesTags: ['Preferencias']
    }),

    // Crear preferencias
    createPreferencias: builder.mutation({
      query: (preferenciasData) => ({
        url: 'preferencias/mi-perfil',
        method: 'POST',
        body: preferenciasData
      }),
      invalidatesTags: ['Preferencias']
    }),

    // Actualizar preferencias
    updatePreferencias: builder.mutation({
      query: (preferenciasData) => ({
        url: 'preferencias/mi-perfil',
        method: 'PUT',
        body: preferenciasData
      }),
      invalidatesTags: ['Preferencias']
    }),

    // Eliminar preferencias
    deletePreferencias: builder.mutation({
      query: () => ({
        url: 'preferencias/mi-perfil',
        method: 'DELETE'
      }),
      invalidatesTags: ['Preferencias']
    })
  })
})

export const {
  useGetPreferenciasQuery,
  useCreatePreferenciasMutation,
  useUpdatePreferenciasMutation,
  useDeletePreferenciasMutation
} = preferenciasApi