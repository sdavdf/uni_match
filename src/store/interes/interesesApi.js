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
  console.log('🔍 [Intereses API] Request:', {
    url: args.url,
    method: args.method,
    body: args.body
  });
  
  const result = await baseQuery(args, api, extraOptions);
  
  console.log('🔍 [Intereses API] Response:', {
    status: result.meta?.response?.status,
    data: result.data,
    error: result.error
  });
  
  return result;
};

export const interesesApi = createApi({
  reducerPath: 'interesesApi',
  baseQuery: baseQueryWithLogging, // ✅ Usa el base query con logging
  tagTypes: ['Intereses'],
  endpoints: (builder) => ({
    getIntereses: builder.query({
      query: () => 'intereses/mi-perfil',
      providesTags: ['Intereses'],
    }),
    createIntereses: builder.mutation({
      query: (interesesData) => ({
        url: 'intereses/mi-perfil',
        method: 'POST',
        body: interesesData,
      }),
      invalidatesTags: ['Intereses'],
    }),
    updateIntereses: builder.mutation({
      query: (interesesData) => ({
        url: 'intereses/mi-perfil',
        method: 'PUT',
        body: interesesData,
      }),
      invalidatesTags: ['Intereses'],
    }),
    deleteIntereses: builder.mutation({
      query: () => ({
        url: 'intereses/mi-perfil',
        method: 'DELETE',
      }),
      invalidatesTags: ['Intereses'],
    }),
  }),
});

export const {
  useGetInteresesQuery,
  useCreateInteresesMutation,
  useUpdateInteresesMutation,
  useDeleteInteresesMutation,
} = interesesApi;