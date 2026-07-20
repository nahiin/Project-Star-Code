/**
 * Maps app route / nav keys to API permission resource names (prefix before `.action`).
 * Example: `user.index` → resource `user`, action `index`.
 *
 * NAV_RESOURCE_MAP — used for future RBAC (routes, buttons) when enforcement is enabled.
 * PUBLIC_AUTHENTICATED_ROUTE_KEYS — development: any logged-in user can open these routes/menus.
 * Remove keys from PUBLIC_* (or gate behind an env flag) before production RBAC.
 */
export const NAV_RESOURCE_MAP = {
  users: 'user',
  subscriptions: 'subscription',
  subjects: 'subject',
  'subjects-upload': 'subject',
  classes: 'class',
  sessions: 'session',
  'assessments-quizzes': 'quiz',
  'assessments-exams': 'exam',
  'premium-content': 'premium',
  'premium-badges': 'badge',
  'analytics-overview': 'analytics',
  'analytics-reports': 'report',
  'settings-general': 'setting',
  'roles-permissions': 'permission',
};

/**
 * Development — all app pages + settings menus visible without API permissions.
 * Keys match `RoutesConfig` and `NavigationConfig`.
 */
export const PUBLIC_AUTHENTICATED_ROUTE_KEYS = [
  // Top-level pages
  'dashboard.default',
  'users',
  'users.details',
  'subscriptions',
  'subjects',
  'subjects-upload',
  'classes',
  'sessions',
  'roles-permissions',
  // Assessments
  'assessments',
  'assessments-quizzes',
  'assessments-exams',
  // Premium
  'premium',
  'premium-content',
  'premium-badges',
  // Analytics
  'analytics',
  'analytics-overview',
  'analytics-reports',
  // Settings
  'settings',
  'settings-general',
  // Misc routes
  'unauthorized',
  'feature-placeholder',
];

/** Routes that require an action other than `index`. */
export const ROUTE_ACTION_OVERRIDE = {
  'users.details': 'show',
  'subjects-upload': 'store',
};

export const PERMISSION_ACTIONS = {
  INDEX: 'index',
  STORE: 'store',
  SHOW: 'show',
  UPDATE: 'update',
  DELETE: 'delete',
};

export function getResourceForNavKey(navKey) {
  return NAV_RESOURCE_MAP[navKey] ?? null;
}

export function isPublicAuthenticatedRoute(routeKey) {
  return PUBLIC_AUTHENTICATED_ROUTE_KEYS.includes(routeKey);
}

export function getRoutePermissionRequirement(routeKey) {
  if (isPublicAuthenticatedRoute(routeKey)) return null;
  const resource = NAV_RESOURCE_MAP[routeKey];
  if (!resource) return null;
  const action = ROUTE_ACTION_OVERRIDE[routeKey] || PERMISSION_ACTIONS.INDEX;
  return { resource, action };
}

export function getNavPermissionRequirement(navKey) {
  const resource = NAV_RESOURCE_MAP[navKey];
  if (!resource) return null;
  return { resource, action: PERMISSION_ACTIONS.INDEX };
}
