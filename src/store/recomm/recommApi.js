// src/store/recomm/recommApi.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const recommApi = createApi({
  reducerPath: 'recommApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:8000/' }),
  endpoints: (builder) => ({
    getRecomendados: builder.query({
      query: ({ userId, topN = 6 }) => `recomendar/${userId}?top_n=${topN}`,
      transformResponse: (resp) => resp.recomendaciones || [],
    }),
    ping: builder.query({ query: () => 'health' }),
  })
});

export const { useGetRecomendadosQuery, usePingQuery } = recommApi;
