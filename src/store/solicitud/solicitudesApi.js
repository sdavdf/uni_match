// src/store/solicitud/solicitudesApi.js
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

export const solicitudesApi = createApi({
  reducerPath: 'solicitudesApi',
  baseQuery,
  tagTypes: ['Solicitudes'],
  endpoints: (builder) => ({
    // Crear solicitud
    crearSolicitud: builder.mutation({
      query: (payload) => ({
        url: 'solicitudes',
        method: 'POST',
        body: payload, // { alojamientoId, mensaje, ofertaPrecio }
      }),
      invalidatesTags: ['Solicitudes'],
    }),

    // Listar mis recibidas / enviadas
    getRecibidas: builder.query({
      query: () => 'solicitudes/recibidas',
      providesTags: ['Solicitudes'],
    }),
    getEnviadas: builder.query({
      query: () => 'solicitudes/enviadas',
      providesTags: ['Solicitudes'],
    }),

    // Filtros por estado
    getRecibidasPorEstado: builder.query({
      query: (estado) => `solicitudes/recibidas/estado/${estado}`,
      providesTags: ['Solicitudes'],
    }),
    getEnviadasPorEstado: builder.query({
      query: (estado) => `solicitudes/enviadas/estado/${estado}`,
      providesTags: ['Solicitudes'],
    }),

    // Responder / Cancelar
    responderSolicitud: builder.mutation({
      query: ({ solicitudId, estado, motivo }) => ({
        url: `solicitudes/${solicitudId}/responder`,
        method: 'PUT',
        body: { estado, motivo },
      }),
      invalidatesTags: ['Solicitudes'],
    }),
    cancelarSolicitud: builder.mutation({
      query: (solicitudId) => ({
        url: `solicitudes/${solicitudId}/cancelar`,
        method: 'PUT',
      }),
      invalidatesTags: ['Solicitudes'],
    }),
  }),
});

export const {
  useCrearSolicitudMutation,
  useGetRecibidasQuery,
  useGetEnviadasQuery,
  useGetRecibidasPorEstadoQuery,
  useGetEnviadasPorEstadoQuery,
  useResponderSolicitudMutation,
  useCancelarSolicitudMutation,
} = solicitudesApi;

// Alias opcionales (si en algún sitio usaste nombres en inglés)
export const useCreateSolicitudMutation = solicitudesApi.useCrearSolicitudMutation;
