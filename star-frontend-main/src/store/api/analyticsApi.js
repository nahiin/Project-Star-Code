import { apiSlice } from './apiSlice';

export const analyticsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAnalyticsOverview: builder.query({
      query: () => ({
        url: '/analytics/overview',
      }),
      providesTags: [{ type: 'Analytics', id: 'OVERVIEW' }],
    }),

    getAnalyticsRevenue: builder.query({
      query: () => ({
        url: '/analytics/revenue',
      }),
      providesTags: [{ type: 'Analytics', id: 'REVENUE' }],
    }),

    getAnalyticsSubscriptions: builder.query({
      query: () => ({
        url: '/analytics/subscriptions',
      }),
      providesTags: [{ type: 'Analytics', id: 'SUBSCRIPTIONS' }],
    }),

    getAnalyticsUsers: builder.query({
      query: () => ({
        url: '/analytics/users',
      }),
      providesTags: [{ type: 'Analytics', id: 'USERS' }],
    }),

    getAnalyticsInvoices: builder.query({
      query: () => ({
        url: '/analytics/invoices',
      }),
      providesTags: [{ type: 'Analytics', id: 'INVOICES' }],
    }),
  }),
});

export const {
  useGetAnalyticsOverviewQuery,
  useGetAnalyticsRevenueQuery,
  useGetAnalyticsSubscriptionsQuery,
  useGetAnalyticsUsersQuery,
  useGetAnalyticsInvoicesQuery,
} = analyticsApi;
