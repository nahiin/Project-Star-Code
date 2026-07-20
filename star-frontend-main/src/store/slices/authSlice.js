import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  AUTH_MENU,
  AUTH_PERMISSIONS,
  AUTH_TOKEN,
  AUTH_USER,
  AUTH_DIRECT_ACCESS_PERMISSIONS,
} from 'constants/AuthConstant';
import AuthService from 'services/AuthService';
import { extractPermissionsFromUser } from 'utils/rbac';
import { getDefaultAuthenticatedPath } from 'utils/navAccess';

function readStoredPermissions() {
  try {
    const raw = localStorage.getItem(AUTH_PERMISSIONS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    /* ignore */
  }
  try {
    const user = JSON.parse(localStorage.getItem(AUTH_USER) || 'null');
    return extractPermissionsFromUser(user);
  } catch {
    return [];
  }
}

function persistAuthSession({ token, user, permissions }) {
  localStorage.setItem(AUTH_TOKEN, token);
  localStorage.setItem(AUTH_USER, JSON.stringify(user));
  localStorage.setItem(AUTH_PERMISSIONS, JSON.stringify(permissions));
  localStorage.removeItem(AUTH_MENU);
  localStorage.removeItem(AUTH_DIRECT_ACCESS_PERMISSIONS);
}

function clearAuthSession() {
  localStorage.removeItem(AUTH_TOKEN);
  localStorage.removeItem(AUTH_USER);
  localStorage.removeItem(AUTH_MENU);
  localStorage.removeItem(AUTH_PERMISSIONS);
  localStorage.removeItem(AUTH_DIRECT_ACCESS_PERMISSIONS);
}

export const initialState = {
  loading: false,
  message: '',
  showMessage: false,
  redirect: '',
  token: localStorage.getItem(AUTH_TOKEN) || null,
  user: JSON.parse(localStorage.getItem(AUTH_USER) || 'null'),
  menu: null,
  permissions: readStoredPermissions(),
  directAccessPermissions: [],
};

export const signIn = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  const { email, password } = data;
  try {
    const response = await AuthService.login({ email, password });
    const token = response.token ?? response.data?.token;
    const user = response.user ?? response.data?.user;
    const permissions = extractPermissionsFromUser(user);
    persistAuthSession({ token, user, permissions });
    return { token, user, menu: null, permissions, directAccessPermissions: [] };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Error');
  }
});

export const signUp = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  const { name, email, password, confirm } = data;
  try {
    const response = await AuthService.register({
      name,
      email,
      password,
      password_confirmation: confirm,
    });
    return response;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Error');
  }
});

export const signOut = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await AuthService.logout();
    clearAuthSession();
  } catch (err) {
    clearAuthSession();
    return rejectWithValue(err.response?.data?.message || 'Logout failed');
  }
});

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    authenticated: (state, action) => {
      state.loading = false;
      state.redirect = '/';
      state.token = action.payload;
    },
    showAuthMessage: (state, action) => {
      state.message = action.payload;
      state.showMessage = true;
      state.loading = false;
    },
    hideAuthMessage: state => {
      state.message = '';
      state.showMessage = false;
    },
    signOutSuccess: state => {
      state.loading = false;
      state.token = null;
      state.user = null;
      state.menu = null;
      state.permissions = [];
      state.directAccessPermissions = [];
      state.redirect = '/';
    },
    showLoading: state => {
      state.loading = true;
    },
    signInSuccess: (state, action) => {
      state.loading = false;
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.menu = action.payload.menu ?? null;
      state.permissions = action.payload.permissions ?? extractPermissionsFromUser(action.payload.user);
      state.directAccessPermissions = action.payload.directAccessPermissions ?? [];
    },
  },
  extraReducers: builder => {
    builder
      .addCase(signIn.pending, state => {
        state.loading = true;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.loading = false;
        state.redirect = getDefaultAuthenticatedPath(action.payload.permissions);
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.menu = action.payload.menu;
        state.permissions = action.payload.permissions;
        state.directAccessPermissions = action.payload.directAccessPermissions;
      })
      .addCase(signIn.rejected, (state, action) => {
        state.message = action.payload;
        state.showMessage = true;
        state.loading = false;
      })
      .addCase(signOut.fulfilled, state => {
        state.loading = false;
        state.token = null;
        state.user = null;
        state.menu = null;
        state.permissions = [];
        state.directAccessPermissions = [];
        state.redirect = '/';
      })
      .addCase(signOut.rejected, state => {
        state.loading = false;
        state.token = null;
        state.user = null;
        state.menu = null;
        state.permissions = [];
        state.directAccessPermissions = [];
        state.redirect = '/';
      })
      .addCase(signUp.pending, state => {
        state.loading = true;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.loading = false;
        state.showMessage = true;
        state.message = action.payload.message || 'Registration successful! Please login to continue.';
      })
      .addCase(signUp.rejected, (state, action) => {
        state.message = action.payload;
        state.showMessage = true;
        state.loading = false;
      });
  },
});

export const { authenticated, showAuthMessage, hideAuthMessage, signOutSuccess, showLoading, signInSuccess } =
  authSlice.actions;

export default authSlice.reducer;
