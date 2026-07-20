import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { API_BASE_URL } from '@/constants/config';
import type { AuthUser } from '@/store/auth-slice';
import type { RootState } from '@/store';

export type LoginResponse = { message: string; user: AuthUser; token: string };

export type DashboardMetric = {
  key: string;
  label: string;
  value: string;
  growth: string;
  icon: string;
};

export type DashboardResponse = {
  greeting: {
    title: string;
    date: string;
    status_title: string;
    status_message: string;
    last_login: string;
  };
  metrics: DashboardMetric[];
};

export type Subject = {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  status: string;
  subject_code: string | null;
};

export type Topic = {
  id: string;
  subject_id: string;
  name: string;
  description: string | null;
  sequence: number | null;
  status: string;
};

export type ContentItem = {
  id: string;
  topic_id: string;
  type: 'video' | 'document' | 'test' | 'live';
  title: string;
  description: string | null;
  file_url: string | null;
  duration: number | null;
  status: string;
  sequence: number | null;
};

/**
 * The two content-listing endpoints (topics, content) nest their arrays
 * under a named key rather than the conventional `data`, and — depending on
 * whether the backend's underlying paginator serializes flat or wrapped —
 * may or may not add its own `data` layer under that. Handle both shapes
 * defensively rather than assuming one.
 */
function unwrapList<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === 'object' && Array.isArray((value as { data?: unknown }).data)) {
    return (value as { data: T[] }).data;
  }
  return [];
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      headers.set('accept', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Dashboard', 'Subjects', 'Topics', 'Content', 'Profile'],
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, { email: string; password: string }>({
      query: (body) => ({ url: '/login', method: 'POST', body }),
    }),
    logout: builder.mutation<{ message: string }, void>({
      query: () => ({ url: '/logout', method: 'POST' }),
    }),
    getProfile: builder.query<AuthUser, void>({
      query: () => '/auth/profile',
      providesTags: ['Profile'],
    }),
    getDashboard: builder.query<DashboardResponse, void>({
      query: () => '/dashboard',
      providesTags: ['Dashboard'],
    }),
    getSubjects: builder.query<Subject[], void>({
      query: () => '/subjects',
      transformResponse: (response: unknown) => unwrapList<Subject>((response as { data?: unknown })?.data),
      providesTags: ['Subjects'],
    }),
    getTopics: builder.query<Topic[], { subjectId: string }>({
      query: ({ subjectId }) => `/topics?subject_id=${subjectId}`,
      transformResponse: (response: unknown) => unwrapList<Topic>((response as { topics?: unknown })?.topics),
      providesTags: ['Topics'],
    }),
    getContentItems: builder.query<ContentItem[], { topicId: string }>({
      query: ({ topicId }) => `/content?topic_id=${topicId}`,
      transformResponse: (response: unknown) =>
        unwrapList<ContentItem>((response as { content_items?: unknown })?.content_items),
      providesTags: ['Content'],
    }),
  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
  useGetProfileQuery,
  useGetDashboardQuery,
  useGetSubjectsQuery,
  useGetTopicsQuery,
  useGetContentItemsQuery,
} = api;
