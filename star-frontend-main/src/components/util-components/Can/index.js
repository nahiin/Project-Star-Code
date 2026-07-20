import React from 'react';
import usePermissions from 'hooks/usePermissions';

/**
 * Renders children only when the user has `resource.action` (e.g. user.store).
 */
export default function Can({ resource, action, children, fallback = null }) {
  const { can } = usePermissions();

  if (!resource || !action) {
    return children ?? null;
  }

  return can(resource, action) ? children : fallback;
}
