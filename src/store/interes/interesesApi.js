import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseQuery = fetchBaseQuery({
  baseUrl: 'http://localhost:8084/api/',
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('token');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

// 🔍 BASE QUERY CON LOGGING
const baseQueryWithLogging = async (args, api, extraOptions) => {
  console.log('🔍 [Intereses API] Request:', {
    url: args.url,
    method: args.method,
    body: args.body,
  });

  const result = await baseQuery(args, api, extraOptions);

  console.log('🔍 [Intereses API] Response:', {
    status: result.meta?.response?.status,
    data: result.data,
    error: result.error,
  });

  return result;
};

export const interesesApi = createApi({
  reducerPath: 'interesesApi',
  baseQuery: baseQueryWithLogging,
  tagTypes: ['Intereses'],
  endpoints: (builder) => ({
    // ✅ OBTENER MIS INTERESES (GET /intereses/mi-perfil)
    getIntereses: builder.query({
      query: () => 'intereses/mi-perfil',
      providesTags: ['Intereses'],
    }),

    // ✅ GUARDAR / ACTUALIZAR INTERESES (PUT /intereses/mi-perfil)
    //    (sirve tanto para crear como para actualizar)
    saveIntereses: builder.mutation({
      query: (interesesData) => ({
        url: 'intereses/mi-perfil',
        method: 'PUT',
        body: interesesData,
      }),
      invalidatesTags: ['Intereses'],
    }),
  }),
});

export const {
  useGetInteresesQuery,
  useSaveInteresesMutation,
} = interesesApi;
