import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const favoritosApi = createApi({
  reducerPath: 'favoritosApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:8084/api/', // 👈 Puerto/raíz correctos
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token'); // debe guardarse en el login
      if (token) headers.set('Authorization', `Bearer ${token}`);
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Favoritos'],
  endpoints: (builder) => ({
    // 1) Verificar si es favorito
    esFavorito: builder.query({
      query: (alojamientoId) => `favoritos/${alojamientoId}/es-favorito`,
      providesTags: (result, error, id) => [{ type: 'Favoritos', id }],
      transformResponse: (resp) => {
        // resp puede venir como { favorito: true } o boolean directamente
        if (typeof resp === 'boolean') return resp;
        if (resp && typeof resp.favorito === 'boolean') return resp.favorito;
        return false;
      },
    }),

    // 2) Agregar a favoritos
    addFavorito: builder.mutation({
      query: (alojamientoId) => ({
        url: `favoritos/${alojamientoId}`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Favoritos', id }],
    }),

    // 4) Eliminar de favoritos
    removeFavorito: builder.mutation({
      query: (alojamientoId) => ({
        url: `favoritos/${alojamientoId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Favoritos', id }],
    }),

    // 3) Listar mis favoritos
    getMisFavoritos: builder.query({
      query: () => 'favoritos/mis',
      providesTags: ['Favoritos'],
    }),
  }),
});

export const {
  useEsFavoritoQuery,
  useAddFavoritoMutation,
  useRemoveFavoritoMutation,
  useGetMisFavoritosQuery,
} = favoritosApi;
