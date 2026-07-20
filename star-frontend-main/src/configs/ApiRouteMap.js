import { APP_PREFIX_PATH } from './AppConfig';

/**
 * Map backend `route_name` → frontend path.
 * If a route_name isn't mapped, we route to a generic Feature page.
 */
export const API_ROUTE_NAME_TO_PATH = {
  // System / Roles & Permissions
  'system.role.permissions.index': `${APP_PREFIX_PATH}/roles-permissions`,
  'system.role.permissions.update': `${APP_PREFIX_PATH}/roles-permissions`,
  'system.role.permissions.role-page-assosiations': `${APP_PREFIX_PATH}/roles-permissions`,
  // Legacy key for role-page-assosiations
  'role.permissions': `${APP_PREFIX_PATH}/roles-permissions`,
  'role.permissions.role-page-assosiations': `${APP_PREFIX_PATH}/roles-permissions`,
  // Classes
  'class.class.management.index': '/classes',
  'class.class.management.show': '/classes',
  'class.class.management.store': '/classes',
  'class.class.management.update': '/classes',
  'class.class.management.destroy': '/classes',
  // Sessions
  'session.session.management.index': `${APP_PREFIX_PATH}/sessions`,
  'session.session.management.show': `${APP_PREFIX_PATH}/sessions`,
  'session.session.management.store': `${APP_PREFIX_PATH}/sessions`,
  'session.session.management.update': `${APP_PREFIX_PATH}/sessions`,
  'session.session.management.destroy': `${APP_PREFIX_PATH}/sessions`,
  // Subjects
  'subjects.subject.management.index': `${APP_PREFIX_PATH}/subjects`,
  'subjects.subject.management.show': `${APP_PREFIX_PATH}/subjects`,
  'subjects.subject.management.store': `${APP_PREFIX_PATH}/subjects`,
  'subjects.subject.management.update': `${APP_PREFIX_PATH}/subjects`,
  'subjects.subject.management.destroy': `${APP_PREFIX_PATH}/subjects`,
  // Users (API menu uses user_management.*)
  'user_management.user.management.index': `${APP_PREFIX_PATH}/users`,
  'user_management.user.management.show': `${APP_PREFIX_PATH}/users`,
  'user_management.user.management.store': `${APP_PREFIX_PATH}/users`,
  'user_management.user.management.update': `${APP_PREFIX_PATH}/users`,
  'user_management.user.management.destroy': `${APP_PREFIX_PATH}/users`,
  // Users (alternate route_name)
  'users.user.management.index': `${APP_PREFIX_PATH}/users`,
  'users.user.management.show': `${APP_PREFIX_PATH}/users`,
  'users.user.management.store': `${APP_PREFIX_PATH}/users`,
  'users.user.management.update': `${APP_PREFIX_PATH}/users`,
  'users.user.management.destroy': `${APP_PREFIX_PATH}/users`,
};

export const fallbackFeaturePath = (routeName, method) => {
  const params = new URLSearchParams();
  if (routeName) params.set('route', routeName);
  if (method) params.set('method', method);
  return `${APP_PREFIX_PATH}/feature?${params.toString()}`;
};

