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

const baseQueryWithReauth = async (args, api, extraOptions) => {
  const res = await rawBaseQuery(args, api, extraOptions);
  if (res?.error?.status === 401) {
    // Token inválido/expirado
    localStorage.removeItem('token');
    // Redirige suave al login
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  }
  return res;
};

export const solicitudesApi = createApi({
  reducerPath: 'solicitudesApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Solicitud'],
  endpoints: (builder) => ({
    // LISTADOS
    getRecibidas: builder.query({
      query: () => 'solicitudes/recibidas',
      providesTags: ['Solicitud'],
    }),
    getEnviadas: builder.query({
      query: () => 'solicitudes/enviadas',
      providesTags: ['Solicitud'],
    }),

    // Detalles por ID (nuevo endpoint que unifica todo)
    getSolicitudDetalles: builder.query({
      query: (id) => `solicitudes/${id}/detalles`,
      providesTags: (r, e, id) => [{ type: 'Solicitudes', id }],
    }),

    // CREAR, RESPONDER, CANCELAR
    crearSolicitud: builder.mutation({
      query: (body) => ({
        url: 'solicitudes',
        method: 'POST',
        body, // { alojamientoId, mensaje, ofertaPrecio? }
      }),
      invalidatesTags: ['Solicitud'],
    }),

    responderSolicitud: builder.mutation({
      query: ({ solicitudId, estado, motivo }) => ({
        url: `solicitudes/${solicitudId}/responder`,
        method: 'PUT',
        body: { estado, motivo },
      }),
      invalidatesTags: (r, e, { solicitudId }) => [
        'Solicitud',
        { type: 'Solicitud', id: solicitudId },
      ],
    }),

    cancelarSolicitud: builder.mutation({
      query: (solicitudId) => ({
        url: `solicitudes/${solicitudId}/cancelar`,
        method: 'PUT',
      }),
      invalidatesTags: (r, e, id) => [
        'Solicitud',
        { type: 'Solicitud', id },
      ],
    }),
  }),
});

export const {
  useGetRecibidasQuery,
  useGetEnviadasQuery,
  useGetSolicitudDetallesQuery,
  useCrearSolicitudMutation,
  useResponderSolicitudMutation,
  useCancelarSolicitudMutation,
} = solicitudesApi;
