import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const alojamientoApi = createApi({
  reducerPath: "alojamientoApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:8084/api/",
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth?.token;
      console.log("Token en prepareHeaders:", token); 
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["Alojamiento"],
  endpoints: (builder) => ({
    /* ===============================
       ALOJAMIENTOS GENERALES
    ================================ */
    getAlojamientos: builder.query({
      query: () => "alojamientos",
      providesTags: ["Alojamiento"],
    }),

    getAlojamientoById: builder.query({
      query: (id) => `alojamientos/${id}`,
    }),

    /* ===============================
       RECOMENDADOS / GEO
    ================================ */
    getMasVisitadosCerca: builder.query({
      query: ({ lat, lon, radio }) =>
        `alojamientos/recom/mas-visitados?lat=${lat}&lon=${lon}&radio=${radio}`,
      providesTags: ["Alojamiento"],
    }),

    /* ===============================
       MIS PUBLICACIONES
    ================================ */
    getMisPublicaciones: builder.query({
      query: () => "alojamientos/mis-publicaciones",
      providesTags: ["Alojamiento"],
    }),

    getRecomendadosPorLugar: builder.query({
      query: (nombre) => `/alojamientos/recom/filtros?nombre=${nombre}`,
    }),

    /* ===============================
       CREAR ALOJAMIENTO (NO CAMBIADO)
    ================================ */
    createAlojamiento: builder.mutation({
      query: (data) => ({
        url: "alojamientos",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Alojamiento"],
    }),

    /* ===============================
       EDITAR ALOJAMIENTO
    ================================ */
    updateAlojamiento: builder.mutation({
      query: ({ id, data }) => ({
        url: `alojamientos/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Alojamiento"],
    }),

    /* ===============================
       ELIMINAR ALOJAMIENTO
    ================================ */
    deleteAlojamiento: builder.mutation({
      query: (id) => ({
        url: `alojamientos/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Alojamiento"],
    }),
  }),
});

/* ===============================
   EXPORTS — ESTABLES
================================ */
export const {
  useGetAlojamientosQuery,
  useGetAlojamientoByIdQuery,
  useGetMasVisitadosCercaQuery,
  useGetMisPublicacionesQuery,
  useLazyGetAlojamientoByIdQuery,
  useCreateAlojamientoMutation,
  useGetRecomendadosPorLugarQuery,
  useUpdateAlojamientoMutation,
  useDeleteAlojamientoMutation,
} = alojamientoApi;
