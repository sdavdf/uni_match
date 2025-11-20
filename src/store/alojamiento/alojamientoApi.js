// store/alojamiento/alojamientoApi.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseQuery = fetchBaseQuery({
  baseUrl: 'http://localhost:8084/api/',
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('token')
    if (token) headers.set('Authorization', `Bearer ${token}`)
    return headers
  }
})

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions)
  if (result.error && result.error.status === 401) {
    console.log('Token expired, redirecting to login...')
    localStorage.removeItem('token')
    window.location.href = '/login'
  }
  return result
}

// Sanitiza posibles strings como "20.0m" -> "20.0"
const cleanNumber = (val) => {
  if (val === null || val === undefined) return ''
  const s = String(val).trim()
  const cleaned = s.replace(/[^\d.]/g, '')
  return cleaned
}

export const alojamientoApi = createApi({
  reducerPath: 'alojamientoApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Alojamiento'],
  endpoints: (builder) => ({
    // ÚNICO hook de listados con ruteo inteligente
    getAlojamientos: builder.query({
      query: (filters = {}) => {
        const orden = (filters.orden || '').trim()

        // 1) Ordenaciones independientes
        if (orden === 'precio-asc') return 'alojamientos/ordenar/precio-asc'
        if (orden === 'precio-desc') return 'alojamientos/ordenar/precio-desc'
        if (orden === 'recientes')  return 'alojamientos/ordenar/recientes'

        // 2) Filtro por precio independiente (si hay ambos)
        const precioMin = cleanNumber(filters.precioMin)
        const precioMax = cleanNumber(filters.precioMax)
        if (precioMin && precioMax) {
          const params = new URLSearchParams({ precioMin, precioMax })
          return `alojamientos/filtros/precio?${params.toString()}`
        }

        // 3) Filtro por distancia independiente (si hay distancia)
        const distanciaMax = cleanNumber(filters.distanciaMax)
        if (distanciaMax) {
          const params = new URLSearchParams({ distanciaMax })
          return `alojamientos/filtros/distancia?${params.toString()}`
        }

        // 4) Listado general si no hay nada
        return 'alojamientos'
      },
      providesTags: ['Alojamiento']
    }),

    // Mis publicaciones
    getMisPublicaciones: builder.query({
      query: () => 'alojamientos/mis-publicaciones',
      providesTags: ['Alojamiento']
    }),

    // Crear
    createAlojamiento: builder.mutation({
      query: (alojamientoData) => ({
        url: 'alojamientos',
        method: 'POST',
        body: alojamientoData
      }),
      invalidatesTags: ['Alojamiento']
    }),

    // Detalle por ID
    getAlojamientoById: builder.query({
      query: (id) => `alojamientos/${id}`,
      providesTags: (r, e, id) => [{ type: 'Alojamiento', id }],
    }),

        uploadFotoAlojamiento: builder.mutation({
      query: (file) => {
        const formData = new FormData()
        formData.append('file', file)

        return {
          url: 'alojamientos/fotos',
          method: 'POST',
          body: formData,
        }
      },
    }),
  })
})

export const {
  useGetAlojamientosQuery,
  useGetMisPublicacionesQuery,
  useCreateAlojamientoMutation,
  useGetAlojamientoByIdQuery,
  useUploadFotoAlojamientoMutation,
} = alojamientoApi
