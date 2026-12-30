import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

export interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  status: AuthStatus;
  error: string | null;
}

const initialState: AuthState = {
  token: null,
  isAuthenticated: false,
  status: "idle",
  error: null,
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<{ token: string }>) => {
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.status = "authenticated";
      state.error = null;
    },
    setAuthLoading: (state) => {
      state.status = "loading";
      state.error = null;
    },
    setAuthError: (state, action: PayloadAction<string>) => {
      state.status = "unauthenticated";
      state.error = action.payload;
    },
    logout: () => initialState,
  },
});

export const { setCredentials, setAuthLoading, setAuthError, logout } =
  authSlice.actions;
export default authSlice.reducer;
