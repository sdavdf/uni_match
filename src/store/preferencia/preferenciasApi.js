import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseQuery = fetchBaseQuery({
  baseUrl: 'http://localhost:8084/api/',
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('token');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

// 🔍 CREA UN BASE QUERY CON LOGGING
const baseQueryWithLogging = async (args, api, extraOptions) => {
  console.log('🔍 [Preferencias API] Request:', {
    url: args.url,
    method: args.method,
    body: args.body
  });
  
  const result = await baseQuery(args, api, extraOptions);
  
  console.log('🔍 [Preferencias API] Response:', {
    status: result.meta?.response?.status,
    data: result.data,
    error: result.error
  });
  
  return result;
};

export const preferenciasApi = createApi({
  reducerPath: 'preferenciasApi',
  baseQuery: baseQueryWithLogging, // ✅ Usa el base query con logging
  tagTypes: ['Preferencias'],
  endpoints: (builder) => ({
    getPreferencias: builder.query({
      query: () => 'preferencias/mi-perfil',
      providesTags: ['Preferencias'],
    }),
    createPreferencias: builder.mutation({
      query: (preferenciasData) => ({
        url: 'preferencias/mi-perfil',
        method: 'POST',
        body: preferenciasData,
      }),
      invalidatesTags: ['Preferencias'],
    }),
    updatePreferencias: builder.mutation({
      query: (preferenciasData) => ({
        url: 'preferencias/mi-perfil',
        method: 'PUT',
        body: preferenciasData,
      }),
      invalidatesTags: ['Preferencias'],
    }),
    deletePreferencias: builder.mutation({
      query: () => ({
        url: 'preferencias/mi-perfil',
        method: 'DELETE',
      }),
      invalidatesTags: ['Preferencias'],
    }),
  }),
});

export const {
  useGetPreferenciasQuery,
  useCreatePreferenciasMutation,
  useUpdatePreferenciasMutation,
  useDeletePreferenciasMutation,
} = preferenciasApi;