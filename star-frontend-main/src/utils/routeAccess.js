import { matchPath } from 'react-router-dom';
import { protectedRoutes } from 'configs/RoutesConfig';
import { getRoutePermissionRequirement, isPublicAuthenticatedRoute } from 'configs/PermissionMap';
import { canAccessRoute } from 'utils/rbac';
import { getUnauthorizedPath } from 'utils/navAccess';

export function matchProtectedRoute(pathname) {
  for (const route of protectedRoutes) {
    const matched = matchPath({ path: route.path, end: true }, pathname);
    if (matched) return route;
  }
  return null;
}

export function isUnauthorizedPath(pathname) {
  return pathname === getUnauthorizedPath();
}

export function isRouteAccessDenied(pathname, permissions) {
  if (isUnauthorizedPath(pathname)) return false;

  const route = matchProtectedRoute(pathname);
  if (!route || isPublicAuthenticatedRoute(route.key)) return false;

  const requirement =
    route.meta?.permission ?? getRoutePermissionRequirement(route.key);
  if (!requirement) return false;

  return !canAccessRoute(permissions, requirement);
}

export function routeUsesBlankLayout(pathname) {
  const route = matchProtectedRoute(pathname);
  return route?.meta?.blankLayout === true;
}
