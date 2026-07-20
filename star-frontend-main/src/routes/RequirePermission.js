import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getRoutePermissionRequirement } from 'configs/PermissionMap';
import { canAccessRoute } from 'utils/rbac';
import { getUnauthorizedPath } from 'utils/navAccess';

/**
 * Secondary guard (primary check runs in layouts/index before AppLayout mounts).
 */
function RequirePermission({ children, routeKey, permission }) {
  const permissions = useSelector((state) => state.auth.permissions);
  const requirement = permission ?? getRoutePermissionRequirement(routeKey);

  if (!requirement) {
    return children;
  }

  if (!canAccessRoute(permissions, requirement)) {
    return <Navigate to={getUnauthorizedPath()} replace />;
  }

  return children;
}

export default RequirePermission;
