import { configureStore } from '@reduxjs/toolkit';
import { combineReducers } from '@reduxjs/toolkit';
import { apiSlice } from './api/apiSlice';
import './api/dashboardApi'; // Dashboard aggregate
import './api/classesApi'; // Initialize classes API endpoints
import './api/permissionsApi'; // Initialize permissions API endpoints
import './api/sessionsApi'; // Initialize sessions API endpoints
import './api/subjectsApi'; // Initialize subjects API endpoints
import './api/usersApi'; // Initialize users API endpoints
import './api/subscriptionsApi'; // Subscription endpoints (my list, subscribe, cancel, renew, upgrade)
import './api/invoicesApi'; // Invoice list, statistics, mark-paid/failed, refund
import './api/analyticsApi'; // Analytics overview, revenue, subscriptions, users, invoices
import theme from './slices/themeSlice';
import auth from './slices/authSlice';

const middlewares = [apiSlice.middleware];

const rootReducer = combineReducers({
  theme,
  auth,
  [apiSlice.reducerPath]: apiSlice.reducer,
});

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }).concat(middlewares),
  devTools: process.env.NODE_ENV === 'development',
});

store.asyncReducers = {};

export const injectReducer = (key, reducer) => {
  if (store.asyncReducers[key]) {
    return false;
  }
  store.asyncReducers[key] = reducer;
  const newRootReducer = combineReducers({
    theme,
    auth,
    [apiSlice.reducerPath]: apiSlice.reducer,
    ...store.asyncReducers,
  });
  store.replaceReducer(newRootReducer);
  return store;
};

export default store;
