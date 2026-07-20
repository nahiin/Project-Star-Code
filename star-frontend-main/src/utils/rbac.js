import {
  NAV_RESOURCE_MAP,
  PERMISSION_ACTIONS,
  PUBLIC_AUTHENTICATED_ROUTE_KEYS,
} from 'configs/PermissionMap';

/** Legacy menu API: `routeName` or `routeName:method`. */
export const permissionKey = ({ routeName, method } = {}) => {
  if (!routeName) return '';
  return method ? `${routeName}:${method}` : routeName;
};

export const flattenPermissionsFromMenu = (menu = []) => {
  const perms = new Set();

  for (const module of menu || []) {
    for (const page of module?.pages || []) {
      if (page?.route_name) {
        perms.add(permissionKey({ routeName: page.route_name }));
        if (page?.method) {
          perms.add(permissionKey({ routeName: page.route_name, method: page.method }));
        }
      }
    }
  }

  return perms;
};

export const flattenDirectAccessPermissionsFromMenu = (menu = []) => {
  const perms = new Set();

  for (const module of menu || []) {
    for (const page of module?.pages || []) {
      if (page?.show_in_menu !== true) continue;
      if (page?.route_name) {
        perms.add(permissionKey({ routeName: page.route_name }));
        if (page?.method) {
          perms.add(permissionKey({ routeName: page.route_name, method: page.method }));
        }
      }
    }
  }

  return perms;
};

/** Login/API shape: `user.index`, `user.store`, … */
export const toPermissionKey = (resource, action) => {
  if (!resource || !action) return '';
  return `${resource}.${action}`;
};

export const normalizePermissionList = (permissions) => {
  if (!permissions) return [];
  if (permissions instanceof Set) return [...permissions];
  if (Array.isArray(permissions)) return permissions.filter(Boolean);
  return [];
};

export const toPermissionSet = (permissions) => new Set(normalizePermissionList(permissions));

export const hasPermission = (permissions, required) => {
  if (!required) return true;
  const requiredKey = permissionKey(required);
  if (!requiredKey) return true;

  const set = permissions instanceof Set ? permissions : toPermissionSet(permissions);
  return set.has(requiredKey) || (required.routeName && set.has(permissionKey({ routeName: required.routeName })));
};

/** Check dotted permission e.g. `user.index`. */
export const can = (permissions, resource, action) => {
  if (!resource || !action) return false;
  const set = permissions instanceof Set ? permissions : toPermissionSet(permissions);
  return set.has(toPermissionKey(resource, action));
};

export const canIndex = (permissions, resource) => can(permissions, resource, PERMISSION_ACTIONS.INDEX);
export const canStore = (permissions, resource) => can(permissions, resource, PERMISSION_ACTIONS.STORE);
export const canShow = (permissions, resource) => can(permissions, resource, PERMISSION_ACTIONS.SHOW);
export const canUpdate = (permissions, resource) => can(permissions, resource, PERMISSION_ACTIONS.UPDATE);
export const canDelete = (permissions, resource) => can(permissions, resource, PERMISSION_ACTIONS.DELETE);

export const canAccessRoute = (permissions, requirement) => {
  if (!requirement?.resource) return true;
  return can(permissions, requirement.resource, requirement.action || PERMISSION_ACTIONS.INDEX);
};

/**
 * Filter static navigation tree by `{resource}.index` on leaf items.
 * Parent groups remain when at least one child is visible.
 */
export const filterNavigationByPermissions = (navItems = [], permissions = []) => {
  const set = toPermissionSet(permissions);

  const walk = (items) =>
    (items || [])
      .map((item) => {
        const children = item.submenu?.length ? walk(item.submenu) : [];

        if (children.length > 0) {
          return { ...item, submenu: children };
        }

        if (item.submenu?.length === 0 && !item.path) {
          return null;
        }

        if (PUBLIC_AUTHENTICATED_ROUTE_KEYS.includes(item.key)) {
          return item;
        }

        const resource =
          item.permissionResource ?? item.meta?.permission?.resource ?? NAV_RESOURCE_MAP[item.key];
        if (!resource) {
          return item.path ? item : null;
        }

        return canIndex(set, resource) ? item : null;
      })
      .filter(Boolean);

  return walk(navItems);
};

export const extractPermissionsFromUser = (user) =>
  Array.isArray(user?.permissions) ? user.permissions.filter(Boolean) : [];
