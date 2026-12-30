import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface UserProfile {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  photo?: string | null;
}

export type UserStatus = "idle" | "loading" | "succeeded" | "failed";

export interface UserState {
  profile: UserProfile | null;
  status: UserStatus;
  error: string | null;
}

const initialState: UserState = {
  profile: null,
  status: "idle",
  error: null,
};

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<UserProfile>) => {
      state.profile = action.payload;
      state.status = "succeeded";
      state.error = null;
    },
    updateUser: (state, action: PayloadAction<Partial<UserProfile>>) => {
      state.profile = { ...(state.profile ?? {}), ...action.payload };
      state.status = "succeeded";
      state.error = null;
    },
    setUserLoading: (state) => {
      state.status = "loading";
      state.error = null;
    },
    setUserError: (state, action: PayloadAction<string>) => {
      state.status = "failed";
      state.error = action.payload;
    },
    clearUser: () => initialState,
  },
});

export const {
  setUser,
  updateUser,
  setUserLoading,
  setUserError,
  clearUser,
} = userSlice.actions;
export default userSlice.reducer;
