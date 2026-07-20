import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  status?: string;
  /** UserResource plucks role *names* only, not full role objects. */
  roles?: string[];
};

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  /** True until we've checked SecureStore for a persisted token on app start. */
  isBootstrapping: boolean;
};

const initialState: AuthState = {
  token: null,
  user: null,
  isBootstrapping: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    credentialsReceived(state, action: PayloadAction<{ token: string; user: AuthUser }>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    tokenRestored(state, action: PayloadAction<string | null>) {
      state.token = action.payload;
      state.isBootstrapping = false;
    },
    loggedOut(state) {
      state.token = null;
      state.user = null;
    },
  },
});

export const { credentialsReceived, tokenRestored, loggedOut } = authSlice.actions;
export default authSlice.reducer;
