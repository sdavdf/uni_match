// store/store.js
import { configureStore } from "@reduxjs/toolkit";
import { authApi } from "./authApi";
import authReducer from "./authSlice";
import { alojamientoApi } from "./alojamiento/alojamientoApi";
import { preferenciasApi } from "./preferencia/preferenciasApi";
import { interesesApi } from "./interes/interesesApi";
import { usuariosApi } from "./usuario/usuariosApi";
import { solicitudesApi } from "./solicitud/solicitudesApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [alojamientoApi.reducerPath]: alojamientoApi.reducer,
    [preferenciasApi.reducerPath]: preferenciasApi.reducer,
    [interesesApi.reducerPath]: interesesApi.reducer,
    [usuariosApi.reducerPath]: usuariosApi.reducer,
    [solicitudesApi.reducerPath]: solicitudesApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(authApi.middleware)
      .concat(alojamientoApi.middleware)
      .concat(preferenciasApi.middleware)
      .concat(interesesApi.middleware)
      .concat(usuariosApi.middleware)
      .concat(solicitudesApi.middleware),
});
