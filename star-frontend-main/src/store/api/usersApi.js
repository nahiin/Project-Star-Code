import { apiSlice } from './apiSlice';

function parseMetaNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isNaN(n) ? fallback : n;
}

function normalizePaginationMeta(meta) {
  if (!meta || typeof meta !== 'object') return null;
  return {
    total: parseMetaNumber(meta.total, 0),
    per_page: parseMetaNumber(meta.per_page, 10),
    current_page: parseMetaNumber(meta.current_page, 1),
    last_page: parseMetaNumber(meta.last_page, 1),
    api_version: meta.api_version,
  };
}

/** Normalize list payloads: `{ users: [], meta }`, nested `data`, or plain arrays */
function normalizeUsersListResponse(response) {
  const unwrap = response?.data !== undefined && !Array.isArray(response?.data) ? response.data : response;
  let users;
  if (Array.isArray(unwrap)) users = unwrap;
  else if (Array.isArray(unwrap?.users)) users = unwrap.users;
  else if (Array.isArray(response?.users)) users = response.users;
  else users = [];
  const rawMeta = unwrap?.meta ?? response?.meta;
  const meta = normalizePaginationMeta(rawMeta);
  return { users, meta };
}

function unwrapUser(response) {
  return response?.user ?? response?.data?.user ?? response?.data ?? response;
}

function unwrapUserMutation(response) {
  return {
    message: response?.message,
    user: unwrapUser(response),
  };
}

const USER_TAGS = [
  'Users',
  { type: 'Users', id: 'LIST' },
  { type: 'Users', id: 'ACTIVE_COUNT' },
  { type: 'Users', id: 'ACTIVE_SUBSCRIPTIONS' },
];

export const usersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query({
      query: (params = {}) => ({
        url: '/users',
        params,
      }),
      transformResponse: (response) => normalizeUsersListResponse(response),
      providesTags: [{ type: 'Users', id: 'LIST' }],
    }),

    getUserById: builder.query({
      query: (userId) => ({
        url: `/users/${userId}`,
      }),
      transformResponse: (response) => unwrapUser(response),
      providesTags: (result, error, userId) => [{ type: 'Users', id: userId }],
    }),

    getUserProfile: builder.query({
      query: (userId) => ({
        url: `/users/${userId}/profile`,
      }),
      transformResponse: (response) => unwrapUser(response),
      providesTags: (result, error, userId) => [{ type: 'Users', id: `PROFILE_${userId}` }],
    }),

    getActiveUsersCount: builder.query({
      query: () => ({
        url: '/users/active/count',
      }),
      transformResponse: (response) => ({
        active_subscribers: parseMetaNumber(response?.active_subscribers),
        total_users: parseMetaNumber(response?.total_users),
        inactive_users: parseMetaNumber(response?.inactive_users),
      }),
      providesTags: [{ type: 'Users', id: 'ACTIVE_COUNT' }],
    }),

    getActiveUserSubscriptions: builder.query({
      query: () => ({
        url: '/users/active/subscriptions',
      }),
      transformResponse: (response) => {
        if (Array.isArray(response?.data)) return response.data;
        if (Array.isArray(response)) return response;
        return [];
      },
      providesTags: [{ type: 'Users', id: 'ACTIVE_SUBSCRIPTIONS' }],
    }),

    getUserAccessLogs: builder.query({
      query: ({ userId, ...params }) => ({
        url: `/users/${userId}/access-logs`,
        params,
      }),
      transformResponse: (response) => response?.logs ?? response?.data?.logs ?? response,
    }),

    createUser: builder.mutation({
      query: (body) => ({
        url: '/users/store',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapUserMutation,
      invalidatesTags: USER_TAGS,
    }),

    updateUser: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/users/${id}/update`,
        method: 'PUT',
        body,
      }),
      transformResponse: unwrapUserMutation,
      invalidatesTags: (result, error, { id }) => [
        ...USER_TAGS,
        { type: 'Users', id },
        { type: 'Users', id: `PROFILE_${id}` },
      ],
    }),

    toggleUserStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/users/${id}/toggle-status`,
        method: 'POST',
        body: { status },
      }),
      transformResponse: unwrapUserMutation,
      invalidatesTags: (result, error, { id }) => [
        ...USER_TAGS,
        { type: 'Users', id },
        { type: 'Users', id: `PROFILE_${id}` },
      ],
    }),

    bulkToggleUserStatus: builder.mutation({
      query: (body) => ({
        url: '/users/bulk-toggle-status',
        method: 'POST',
        body,
      }),
      invalidatesTags: USER_TAGS,
    }),

    /** @deprecated Prefer toggleUserStatus — kept for existing UI paths */
    suspendUser: builder.mutation({
      query: (id) => ({
        url: `/users/${id}/toggle-status`,
        method: 'POST',
        body: { status: 'suspended' },
      }),
      transformResponse: unwrapUserMutation,
      invalidatesTags: (result, error, id) => [
        ...USER_TAGS,
        { type: 'Users', id },
        { type: 'Users', id: `PROFILE_${id}` },
      ],
    }),

    resetUserPassword: builder.mutation({
      query: (id) => ({
        url: `/users/${id}/reset-password`,
        method: 'PUT',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Users', id }],
    }),

    impersonateUser: builder.mutation({
      query: (id) => ({
        url: `/users/${id}/impersonate`,
        method: 'POST',
      }),
    }),

    sendUserEmail: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/users/${id}/send-email`,
        method: 'POST',
        body,
      }),
    }),

    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: USER_TAGS,
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useLazyGetUserByIdQuery,
  useGetUserProfileQuery,
  useGetActiveUsersCountQuery,
  useGetActiveUserSubscriptionsQuery,
  useGetUserAccessLogsQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useToggleUserStatusMutation,
  useBulkToggleUserStatusMutation,
  useSuspendUserMutation,
  useResetUserPasswordMutation,
  useImpersonateUserMutation,
  useSendUserEmailMutation,
  useDeleteUserMutation,
} = usersApi;
