import { apiSlice } from './apiSlice';

export const subjectsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSubjects: builder.query({
      query: (params = {}) => ({
        url: '/subjects',
        params: {
          direction: params.direction ?? 'asc',
          per_page: params.per_page ?? 15,
          page: params.page,
          search: params.search,
        },
      }),
      providesTags: ['Subjects'],
    }),

    getSubject: builder.query({
      query: (id) => ({
        url: `/subjects/${id}`,
      }),
      transformResponse: (response) => response?.data ?? response,
      providesTags: (result, error, id) => [{ type: 'Subjects', id }],
    }),

    createSubject: builder.mutation({
      query: (data) => ({
        url: '/subjects/store',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Subjects'],
    }),

    updateSubject: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/subjects/${id}/update`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Subjects', id }, 'Subjects'],
    }),

    deleteSubject: builder.mutation({
      query: (id) => ({
        url: `/subjects/${id}/delete`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Subjects', id }, 'Subjects'],
    }),
  }),
});

export const {
  useGetSubjectsQuery,
  useGetSubjectQuery,
  useCreateSubjectMutation,
  useUpdateSubjectMutation,
  useDeleteSubjectMutation,
} = subjectsApi;
