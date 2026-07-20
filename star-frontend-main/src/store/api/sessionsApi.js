import { apiSlice } from './apiSlice';

export const sessionsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/sessions - list with pagination
    getSessions: builder.query({
      query: (params = {}) => ({
        url: '/sessions',
        params,
      }),
      providesTags: ['Sessions'],
    }),

    // GET /api/v1/sessions/{id}
    getSession: builder.query({
      query: (id) => ({
        url: `/sessions/${id}`,
      }),
      providesTags: (result, error, id) => [{ type: 'Sessions', id }],
    }),

    // POST /api/v1/sessions/store
    createSession: builder.mutation({
      query: (data) => ({
        url: '/sessions/store',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Sessions'],
    }),

    // PUT /api/v1/sessions/{id}/update
    updateSession: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/sessions/${id}/update`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Sessions', id }, 'Sessions'],
    }),

    // DELETE /api/v1/sessions/{id}/delete
    deleteSession: builder.mutation({
      query: (id) => ({
        url: `/sessions/${id}/delete`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Sessions', id }, 'Sessions'],
    }),
  }),
});

export const {
  useGetSessionsQuery,
  useGetSessionQuery,
  useCreateSessionMutation,
  useUpdateSessionMutation,
  useDeleteSessionMutation,
} = sessionsApi;
