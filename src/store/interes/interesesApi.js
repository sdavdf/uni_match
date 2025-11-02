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

export const interesesApi = createApi({
  reducerPath: 'interesesApi',
  baseQuery,
  tagTypes: ['Intereses'],
  endpoints: (builder) => ({
    // Obtener intereses
    getIntereses: builder.query({
      query: () => 'intereses/mi-perfil',
      providesTags: ['Intereses']
    }),

    // Crear intereses
    createIntereses: builder.mutation({
      query: (interesesData) => ({
        url: 'intereses/mi-perfil',
        method: 'POST',
        body: interesesData
      }),
      invalidatesTags: ['Intereses']
    }),

    // Actualizar intereses
    updateIntereses: builder.mutation({
      query: (interesesData) => ({
        url: 'intereses/mi-perfil',
        method: 'PUT',
        body: interesesData
      }),
      invalidatesTags: ['Intereses']
    }),

    // Eliminar intereses
    deleteIntereses: builder.mutation({
      query: () => ({
        url: 'intereses/mi-perfil',
        method: 'DELETE'
      }),
      invalidatesTags: ['Intereses']
    })
  })
})

export const {
  useGetInteresesQuery,
  useCreateInteresesMutation,
  useUpdateInteresesMutation,
  useDeleteInteresesMutation
} = interesesApi