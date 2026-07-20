import { apiSlice } from './apiSlice';

export const classesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get all classes (index) with pagination
    getClasses: builder.query({
      query: (params = {}) => ({
        url: '/classes',
        params,
      }),
      providesTags: ['Classes'],
    }),

    // Get single class (show)
    getClass: builder.query({
      query: (id) => ({
        url: `/classes/${id}`,
      }),
      providesTags: (result, error, id) => [{ type: 'Classes', id }],
    }),

    // Create class (store)
    createClass: builder.mutation({
      query: (data) => ({
        url: '/classes/store',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Classes'],
    }),

    // Update class
    updateClass: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/classes/${id}/update`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Classes', id }, 'Classes'],
    }),

    // Delete class (destroy)
    deleteClass: builder.mutation({
      query: (id) => ({
        url: `/classes/${id}/delete`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Classes', id }, 'Classes'],
    }),

    assignSubjectsToClass: builder.mutation({
      query: ({ id, subject_ids }) => ({
        url: `/classes/${id}/assign-subjects`,
        method: 'POST',
        body: { subject_ids },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Classes', id }, 'Classes'],
    }),
  }),
});

export const {
  useGetClassesQuery,
  useGetClassQuery,
  useCreateClassMutation,
  useUpdateClassMutation,
  useDeleteClassMutation,
  useAssignSubjectsToClassMutation,
} = classesApi;

