import { useMemo, useCallback } from 'react';
import { useSelector } from 'react-redux';
import {
  can as canCheck,
  canIndex,
  canStore,
  canShow,
  canUpdate,
  canDelete,
  toPermissionSet,
} from 'utils/rbac';

export function usePermissions() {
  const permissions = useSelector((state) => state.auth.permissions);

  const set = useMemo(() => toPermissionSet(permissions), [permissions]);

  const can = useCallback((resource, action) => canCheck(set, resource, action), [set]);

  return {
    permissions,
    can,
    canIndex: (resource) => canIndex(set, resource),
    canStore: (resource) => canStore(set, resource),
    canShow: (resource) => canShow(set, resource),
    canUpdate: (resource) => canUpdate(set, resource),
    canDelete: (resource) => canDelete(set, resource),
  };
}

export default usePermissions;
