import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: "http://localhost:8084/api/",
  prepareHeaders: (headers) => {
    const token = localStorage.getItem("token");
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

// (opcional) logger simple
const baseQuery = async (args, api, extraOptions) => {
  const res = await rawBaseQuery(args, api, extraOptions);
  return res;
};

export const usuariosApi = createApi({
  reducerPath: "usuariosApi",
  baseQuery,
  tagTypes: ["Usuario", "Seguidores"],
  endpoints: (builder) => ({
    // MI PERFIL
    getMiPerfil: builder.query({
      query: () => "usuarios/mi-perfil",
      providesTags: ["Usuario"],
    }),

    updateMiPerfil: builder.mutation({
      query: (perfilData) => ({
        url: "usuarios/mi-perfil",
        method: "PUT",
        body: perfilData,
      }),
      invalidatesTags: ["Usuario"],
    }),

    getMiPerfilCompleto: builder.query({
      query: () => "usuarios/mi-perfil/completo",
      providesTags: ["Usuario"],
    }),

    setPerfilCompletado: builder.mutation({
      query: (completado) => ({
        url: "usuarios/mi-perfil/perfil-completado",
        method: "PATCH",
        body: { completado },
      }),
      invalidatesTags: ["Usuario"],
    }),

    // PERFIL PÚBLICO POR ID (👈 ESTE ES EL QUE NECESITAS)
    getPerfilUsuario: builder.query({
      query: (usuarioId) => `usuarios/${usuarioId}/perfil`,
      providesTags: ["Usuario"],
    }),

    // BÚSQUEDA / RECOMENDADOS (si los usas)
    buscarUsuarios: builder.query({
      query: (nombre) => `usuarios/buscar?nombre=${encodeURIComponent(nombre)}`,
      providesTags: ["Usuario"],
    }),
    getRecomendados: builder.query({
      query: () => "usuarios/recomendados",
      providesTags: ["Usuario"],
    }),

    asignarRol: builder.mutation({
      query: ({ usuarioId, rol }) => ({
        url: `usuarios/${usuarioId}/rol`,
        method: "POST",
        body: { rol }, // RolUsuario en el backend
      }),
      invalidatesTags: ["Usuario"],
    }),

    // ESTADÍSTICAS
    getMisEstadisticas: builder.query({
      query: () => "usuarios/mi-perfil/estadisticas",
      providesTags: ["Usuario"],
    }),

    // SOCIAL (seguir / dejar de seguir)
    seguirUsuario: builder.mutation({
      query: (usuarioId) => ({
        url: `usuarios/${usuarioId}/seguir`,
        method: "POST",
      }),
      invalidatesTags: ["Seguidores", "Usuario"],
    }),
    dejarSeguirUsuario: builder.mutation({
      query: (usuarioId) => ({
        url: `usuarios/${usuarioId}/seguir`,
        method: "DELETE",
      }),
      invalidatesTags: ["Seguidores", "Usuario"],
    }),
    verificarSigoUsuario: builder.query({
      query: (usuarioId) => `usuarios/${usuarioId}/sigo`,
      providesTags: ["Seguidores"],
    }),
    getSeguidores: builder.query({
      query: (usuarioId) => `usuarios/${usuarioId}/seguidores`,
      providesTags: ["Seguidores"],
    }),
    getSiguiendo: builder.query({
      query: (usuarioId) => `usuarios/${usuarioId}/siguiendo`,
      providesTags: ["Seguidores"],
    }),
  }),
});

export const {
  useGetMiPerfilQuery,
  useUpdateMiPerfilMutation,
  useGetMiPerfilCompletoQuery,
  useSetPerfilCompletadoMutation,

  useGetPerfilUsuarioQuery,

  useBuscarUsuariosQuery,
  useGetRecomendadosQuery,
  useAsignarRolMutation,



  useGetMisEstadisticasQuery,

  useSeguirUsuarioMutation,
  useDejarSeguirUsuarioMutation,
  useVerificarSigoUsuarioQuery,
  useGetSeguidoresQuery,
  useGetSiguiendoQuery,
} = usuariosApi;
