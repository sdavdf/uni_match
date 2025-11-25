import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseQuery = fetchBaseQuery({
  baseUrl: "http://localhost:8084/api/",
  prepareHeaders: (headers) => {
    const token = localStorage.getItem("token");
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

export const recommApi = createApi({
  reducerPath: "recommApi",
  baseQuery,
  tagTypes: ["Recomm"],
  endpoints: (builder) => ({
    // 🔹 Obtener recomendaciones para un usuario
    getRecomendados: builder.query({
      // params: { userId, topN, excluir }
      query: ({ userId, topN = 12, excluir } = {}) => {
        if (!userId) {
          throw new Error("userId es obligatorio para getRecomendados");
        }

        const params = new URLSearchParams();
        if (topN) params.set("top_n", topN);
        if (Array.isArray(excluir)) {
          excluir.forEach((id) => params.append("excluir", id));
        }

        const qs = params.toString();
        return qs
          ? `recomm/${userId}?${qs}`
          : `recomm/${userId}`;
      },
      // El backend devuelve { usuarioId, recomendaciones }
      transformResponse: (response) => response?.recomendaciones ?? [],
      providesTags: ["Recomm"],
    }),

    // (Opcional) health check admin
    getRecommHealth: builder.query({
      query: () => "recomm/health",
      providesTags: ["Recomm"],
    }),

    // (Opcional) recargar modelo admin
    reloadRecomm: builder.mutation({
      query: () => ({
        url: "recomm/reload",
        method: "POST",
      }),
      invalidatesTags: ["Recomm"],
    }),
  }),
});

export const {
  useGetRecomendadosQuery,
  useGetRecommHealthQuery,
  useReloadRecommMutation,
} = recommApi;
