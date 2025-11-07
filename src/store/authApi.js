// store/authApi.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

// ✅ BASE QUERY SIMPLE para auth (sin lógica de reauth)
const authBaseQuery = fetchBaseQuery({
  baseUrl: 'http://localhost:8084/api/auth/',
  prepareHeaders: (headers) => {
    headers.set('Content-Type', 'application/json')
    return headers
  }
})

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: authBaseQuery, // ✅ Usar baseQuery simple para auth
  tagTypes: ['User'],
  endpoints: (builder) => ({
    // REGISTER
    register: builder.mutation({
      query: (userData) => ({
        url: 'registro',
        method: 'POST',
        body: userData
      }),
      invalidatesTags: ['User']
    }),
    
    // LOGIN
    login: builder.mutation({
      query: (credentials) => ({
        url: 'login',
        method: 'POST',
        body: credentials
      }),
      invalidatesTags: ['User']
    })
  })
})

export const { 
  useRegisterMutation, 
  useLoginMutation 
} = authApi