import { apiSlice } from './apiSlice';

export const dashboardApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDashboard: builder.query({
      query: () => ({
        url: '/dashboard',
      }),
      transformResponse: (response) => response?.data ?? response,
    }),
  }),
});

export const { useGetDashboardQuery } = dashboardApi;
