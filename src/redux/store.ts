import {
  combineReducers,
  configureStore,
  createAction,
  type Reducer,
  type UnknownAction,
} from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { baseApi } from "./api/baseApi";
import "./features/authApi";
import authReducer from "./slices/authSlice";
import inventoryReducer from "./slices/inventorySlice";
import invoiceReducer from "./slices/invoiceSlice";
import userReducer from "./slices/userSlice";
import prescriptionReducer from "./slices/prescriptionSlice";
import {
  loadPersistedState,
  persistState,
  type PersistedState,
} from "./persistence";

const appReducer = combineReducers({
  auth: authReducer,
  user: userReducer,
  inventory: inventoryReducer,
  invoices: invoiceReducer,
  prescription: prescriptionReducer,
  [baseApi.reducerPath]: baseApi.reducer,
});

export const resetSession = createAction("session/reset");

const rootReducer: Reducer<
  ReturnType<typeof appReducer>,
  UnknownAction,
  PersistedState
> = (state, action) =>
  appReducer(action.type === resetSession.type ? undefined : state, action);

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: loadPersistedState(),
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

setupListeners(store.dispatch);
store.subscribe(() => persistState(store.getState()));

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
