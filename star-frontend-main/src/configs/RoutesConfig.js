import React from 'react';
import NProgress from 'nprogress';
import { AUTH_PREFIX_PATH, APP_PREFIX_PATH } from 'configs/AppConfig';

NProgress.configure({
  showSpinner: false,
  trickleSpeed: 200,
  minimum: 0.08,
  easing: 'ease-in-out',
  speed: 500,
  trickle: true,
  trickleRate: 0.02,
});

// Custom loader with incremental progress
const withProgress = promise => {
  NProgress.start();
  const progressInterval = setInterval(() => {
    if (NProgress.status < 0.9) {
      NProgress.inc(0.1);
    }
  }, 300);

  return promise.finally(() => {
    clearInterval(progressInterval);
    NProgress.done();
  });
};

export const publicRoutes = [
  {
    key: 'login',
    path: `${AUTH_PREFIX_PATH}/login`,
    component: React.lazy(() => withProgress(import('views/auth-views/authentication/login'))),
  },
  {
    key: 'register',
    path: `${AUTH_PREFIX_PATH}/register`,
    component: React.lazy(() => withProgress(import('views/auth-views/authentication/register'))),
  },
  {
    key: 'forgot-password',
    path: `${AUTH_PREFIX_PATH}/forgot-password`,
    component: React.lazy(() => withProgress(import('views/auth-views/authentication/forgot-password'))),
  },
];

export const protectedRoutes = [
  {
    key: 'dashboard.default',
    path: `${APP_PREFIX_PATH}/dashboards`,
    component: React.lazy(() => withProgress(import('views/app-views/dashboards/default'))),
  },
  {
    key: 'classes',
    path: '/classes',
    component: React.lazy(() => withProgress(import('views/app-views/classes'))),
  },
  {
    key: 'sessions',
    path: `${APP_PREFIX_PATH}/sessions`,
    component: React.lazy(() => withProgress(import('views/app-views/sessions'))),
  },
  {
    key: 'roles-permissions',
    path: `${APP_PREFIX_PATH}/roles-permissions`,
    component: React.lazy(() => withProgress(import('views/app-views/roles-permissions'))),
  },
  {
    key: 'subjects-upload',
    path: `${APP_PREFIX_PATH}/subjects/upload`,
    component: React.lazy(() => withProgress(import('views/app-views/subjects/UploadContent'))),
  },
  {
    key: 'subjects',
    path: `${APP_PREFIX_PATH}/subjects`,
    component: React.lazy(() => withProgress(import('views/app-views/subjects'))),
  },
  {
    key: 'users.details',
    path: `${APP_PREFIX_PATH}/users/:userId/details`,
    component: React.lazy(() => withProgress(import('views/app-views/users/UserDetails'))),
  },
  {
    key: 'users',
    path: `${APP_PREFIX_PATH}/users`,
    component: React.lazy(() => withProgress(import('views/app-views/users'))),
  },
  {
    key: 'subscriptions',
    path: `${APP_PREFIX_PATH}/subscriptions`,
    component: React.lazy(() => withProgress(import('views/app-views/subscriptions'))),
  },
  {
    key: 'assessments-quizzes',
    path: `${APP_PREFIX_PATH}/assessments/quizzes`,
    component: React.lazy(() => withProgress(import('views/app-views/feature'))),
  },
  {
    key: 'assessments-exams',
    path: `${APP_PREFIX_PATH}/assessments/exams`,
    component: React.lazy(() => withProgress(import('views/app-views/feature'))),
  },
  {
    key: 'premium-content',
    path: `${APP_PREFIX_PATH}/premium/content`,
    component: React.lazy(() => withProgress(import('views/app-views/feature'))),
  },
  {
    key: 'premium-badges',
    path: `${APP_PREFIX_PATH}/premium/badges`,
    component: React.lazy(() => withProgress(import('views/app-views/feature'))),
  },
  {
    key: 'analytics-overview',
    path: `${APP_PREFIX_PATH}/analytics/overview`,
    component: React.lazy(() => withProgress(import('views/app-views/analytics/overview'))),
  },
  {
    key: 'analytics-reports',
    path: `${APP_PREFIX_PATH}/analytics/reports`,
    component: React.lazy(() => withProgress(import('views/app-views/feature'))),
  },
  {
    key: 'settings-general',
    path: `${APP_PREFIX_PATH}/settings/general`,
    component: React.lazy(() => withProgress(import('views/app-views/feature'))),
  },
  {
    key: 'unauthorized',
    path: `${APP_PREFIX_PATH}/unauthorized`,
    component: React.lazy(() => withProgress(import('views/app-views/unauthorized'))),
    meta: { blankLayout: true },
  },
  {
    key: 'feature-placeholder',
    path: `${APP_PREFIX_PATH}/feature`,
    component: React.lazy(() => withProgress(import('views/app-views/feature'))),
  },
];
