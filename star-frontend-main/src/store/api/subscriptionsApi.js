import { apiSlice } from './apiSlice';
import { env } from 'configs/EnvironmentConfig';
import { filenameFromContentDisposition } from 'utils/downloadFile';

const SUBSCRIPTION_LIST_TAGS = [
  'Subscriptions',
  'Invoices',
  { type: 'Subscriptions', id: 'ALL_LIST' },
  { type: 'Subscriptions', id: 'MY_LIST' },
  { type: 'Subscriptions', id: 'ACTIVE' },
  { type: 'Subscriptions', id: 'ACTIVE_COUNT' },
  { type: 'Subscriptions', id: 'ACTIVE_BY_USER' },
  { type: 'Invoices', id: 'LIST' },
  { type: 'Invoices', id: 'STATISTICS' },
];

/** Laravel paginator, `{ data: [] }`, `{ subscriptions: [] }`, or plain arrays */
function normalizeSubscriptionsList(response) {
  if (response == null) return { data: [], total: 0, current_page: 1, per_page: 10, meta: null };
  if (Array.isArray(response)) {
    return { data: response, total: response.length, current_page: 1, per_page: response.length || 10, meta: null };
  }
  if (response?.subscriptions && Array.isArray(response.subscriptions)) {
    const rows = response.subscriptions;
    return { data: rows, total: rows.length, current_page: 1, per_page: rows.length || 10, meta: response.meta ?? null };
  }
  if (Array.isArray(response?.data)) {
    return {
      data: response.data,
      total: response.total ?? response.data.length,
      current_page: response.current_page ?? 1,
      per_page: response.per_page ?? response.data.length,
      meta: response.meta ?? null,
    };
  }
  const body = response?.data ?? response;
  if (Array.isArray(body)) {
    return { data: body, total: body.length, current_page: 1, per_page: body.length || 10, meta: response.meta ?? null };
  }
  if (body && typeof body === 'object' && Array.isArray(body.data) && 'total' in body) {
    return { ...body, meta: body.meta ?? response.meta ?? null };
  }
  if (body?.subscriptions && Array.isArray(body.subscriptions)) {
    const rows = body.subscriptions;
    return { data: rows, total: rows.length, current_page: 1, per_page: rows.length || 10, meta: body.meta ?? response.meta ?? null };
  }
  if (body?.data && Array.isArray(body.data)) {
    return {
      data: body.data,
      total: body.total ?? body.data.length,
      current_page: body.current_page ?? 1,
      per_page: body.per_page ?? body.data.length,
      meta: body.meta ?? response.meta ?? null,
    };
  }
  return { data: [], total: 0, current_page: 1, per_page: 10, meta: null };
}

function unwrapSubscriptionMutation(response) {
  return response?.subscription ?? response?.data?.subscription ?? response?.data ?? response;
}

function unwrapPlansList(response) {
  const plans = response?.plans ?? response?.data?.plans;
  if (Array.isArray(plans)) return plans;
  return [];
}

function unwrapPlan(response) {
  return response?.plan ?? response?.data?.plan ?? response?.data ?? response;
}

export const subscriptionsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ── User subscriptions (api/v1/subscriptions/…) ──────────────────────────

    /** GET /subscriptions/all — paginated list with status, user, plan, date filters */
    getAllSubscriptions: builder.query({
      query: (params = {}) => ({
        url: '/subscriptions/all',
        params,
      }),
      transformResponse: (response) => normalizeSubscriptionsList(response),
      providesTags: [{ type: 'Subscriptions', id: 'ALL_LIST' }],
    }),

    /** GET /subscriptions/export — CSV download (same filter params as /all) */
    exportSubscriptions: builder.mutation({
      async queryFn(params = {}, api) {
        const { token } = api.getState().auth;
        try {
          const searchParams = new URLSearchParams();
          Object.entries(params).forEach(([key, value]) => {
            if (value != null && value !== '' && value !== 'all') {
              searchParams.set(key, String(value));
            }
          });
          const qs = searchParams.toString();
          const url = `${env.API_ENDPOINT_URL}/subscriptions/export${qs ? `?${qs}` : ''}`;
          const response = await fetch(url, {
            method: 'GET',
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
              Accept: 'text/csv, application/octet-stream, */*',
            },
          });
          if (!response.ok) {
            let message = 'Failed to export subscriptions';
            try {
              const errJson = await response.json();
              message = errJson?.message ?? message;
            } catch {
              const errText = await response.text();
              if (errText) message = errText;
            }
            return { error: { status: response.status, data: { message } } };
          }
          const blob = await response.blob();
          const filename =
            filenameFromContentDisposition(response.headers.get('content-disposition')) ??
            'subscriptions-export.csv';
          return { data: { blob, filename } };
        } catch (error) {
          return { error: { status: 'FETCH_ERROR', data: { message: String(error) } } };
        }
      },
    }),

    /** GET /subscriptions/my-subscriptions — authenticated user's subscriptions */
    getMySubscriptions: builder.query({
      query: (params = {}) => ({
        url: '/subscriptions/my-subscriptions',
        params,
      }),
      transformResponse: (response) => normalizeSubscriptionsList(response),
      providesTags: [{ type: 'Subscriptions', id: 'MY_LIST' }],
    }),

    /** GET /subscriptions/my-active — authenticated user's active subscription or null */
    getMyActiveSubscription: builder.query({
      query: () => ({
        url: '/subscriptions/my-active',
      }),
      transformResponse: (response) =>
        response?.subscription ?? response?.data?.subscription ?? response?.data ?? response ?? null,
      providesTags: [{ type: 'Subscriptions', id: 'ACTIVE' }],
    }),

    /** POST /subscriptions/subscribe — body: subscription_plan_id, user_id, auto_renew? */
    subscribeToPlan: builder.mutation({
      query: (body) => ({
        url: '/subscriptions/subscribe',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapSubscriptionMutation,
      invalidatesTags: SUBSCRIPTION_LIST_TAGS,
    }),

    /** POST /subscriptions/bulk-action — body: action (active|canceled|suspended), subscription_ids */
    bulkSubscriptionAction: builder.mutation({
      query: (body) => ({
        url: '/subscriptions/bulk-action',
        method: 'POST',
        body,
      }),
      invalidatesTags: SUBSCRIPTION_LIST_TAGS,
    }),

    /** GET /subscriptions/active/count */
    getActiveSubscriptionsCount: builder.query({
      query: () => ({
        url: '/subscriptions/active/count',
      }),
      transformResponse: (response) =>
        Number(response?.active_subscriptions ?? response?.data?.active_subscriptions ?? 0),
      providesTags: [{ type: 'Subscriptions', id: 'ACTIVE_COUNT' }],
    }),

    /** GET /subscriptions/active/by-user */
    getActiveSubscriptionsByUser: builder.query({
      query: () => ({
        url: '/subscriptions/active/by-user',
      }),
      transformResponse: (response) => (Array.isArray(response) ? response : response?.data ?? []),
      providesTags: [{ type: 'Subscriptions', id: 'ACTIVE_BY_USER' }],
    }),

    /** POST /subscriptions/{subscription}/cancel */
    cancelSubscription: builder.mutation({
      query: (subscriptionId) => ({
        url: `/subscriptions/${subscriptionId}/cancel`,
        method: 'POST',
      }),
      transformResponse: unwrapSubscriptionMutation,
      invalidatesTags: SUBSCRIPTION_LIST_TAGS,
    }),

    /** POST /subscriptions/{subscription}/renew */
    renewSubscription: builder.mutation({
      query: (subscriptionId) => ({
        url: `/subscriptions/${subscriptionId}/renew`,
        method: 'POST',
      }),
      transformResponse: unwrapSubscriptionMutation,
      invalidatesTags: SUBSCRIPTION_LIST_TAGS,
    }),

    /** POST /subscriptions/{subscription}/upgrade */
    upgradeSubscription: builder.mutation({
      query: ({ subscriptionId, subscription_plan_id }) => ({
        url: `/subscriptions/${subscriptionId}/upgrade`,
        method: 'POST',
        body: { subscription_plan_id },
      }),
      transformResponse: unwrapSubscriptionMutation,
      invalidatesTags: SUBSCRIPTION_LIST_TAGS,
    }),

    // ── Subscription plan catalog (separate from user-subscription routes) ─

    getSubscriptionPlans: builder.query({
      query: () => ({
        url: '/subscriptions',
      }),
      transformResponse: (response) => unwrapPlansList(response),
      providesTags: [{ type: 'SubscriptionPlans', id: 'LIST' }],
    }),

    getSubscriptionPlanById: builder.query({
      query: (planId) => ({
        url: `/subscriptions/${planId}`,
      }),
      transformResponse: (response) => unwrapPlan(response),
      providesTags: (result, error, planId) => [{ type: 'SubscriptionPlans', id: planId }],
    }),

    createSubscriptionPlan: builder.mutation({
      query: (body) => ({
        url: '/subscriptions/store',
        method: 'POST',
        body,
      }),
      transformResponse: (response) => unwrapPlan(response),
      invalidatesTags: [{ type: 'SubscriptionPlans', id: 'LIST' }],
    }),

    updateSubscriptionPlan: builder.mutation({
      query: ({ planId, ...body }) => ({
        url: `/subscriptions/${planId}/update`,
        method: 'PUT',
        body,
      }),
      transformResponse: (response) => unwrapPlan(response),
      invalidatesTags: (result, error, { planId }) => [
        { type: 'SubscriptionPlans', id: 'LIST' },
        { type: 'SubscriptionPlans', id: planId },
      ],
    }),

    deleteSubscriptionPlan: builder.mutation({
      query: (planId) => ({
        url: `/subscriptions/${planId}/delete`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'SubscriptionPlans', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetAllSubscriptionsQuery,
  useGetMySubscriptionsQuery,
  useGetActiveSubscriptionsCountQuery,
  useGetActiveSubscriptionsByUserQuery,
  useGetMyActiveSubscriptionQuery,
  useSubscribeToPlanMutation,
  useBulkSubscriptionActionMutation,
  useCancelSubscriptionMutation,
  useRenewSubscriptionMutation,
  useUpgradeSubscriptionMutation,
  useExportSubscriptionsMutation,
  useGetSubscriptionPlansQuery,
  useLazyGetSubscriptionPlanByIdQuery,
  useCreateSubscriptionPlanMutation,
  useUpdateSubscriptionPlanMutation,
  useDeleteSubscriptionPlanMutation,
} = subscriptionsApi;
