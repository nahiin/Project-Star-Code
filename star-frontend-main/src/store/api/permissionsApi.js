import { apiSlice } from './apiSlice';

/** Laravel paginator: { current_page, data: [...], total, ... }. `data` is the rows — never return only that array. */
function unwrapPaginator(body) {
  if (!body || typeof body !== 'object') return body;
  if (Array.isArray(body.data) && 'total' in body) {
    return body;
  }
  const inner = body.data;
  if (inner && typeof inner === 'object' && Array.isArray(inner.data) && 'total' in inner) {
    return inner;
  }
  return body;
}

function listTags(result, tagType) {
  const rows = result?.data;
  if (!Array.isArray(rows)) return [{ type: tagType, id: 'LIST' }];
  return [...rows.map((row) => ({ type: tagType, id: row.id })), { type: tagType, id: 'LIST' }];
}

export const permissionsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // --- Permission definitions (catalog) ---
    getPermissionsList: builder.query({
      query: (params = {}) => ({
        url: '/permissions',
        params,
      }),
      transformResponse: (response) => unwrapPaginator(response),
      providesTags: (result) => listTags(result, 'PermissionCatalog'),
    }),

    getPermissionById: builder.query({
      query: (id) => ({
        url: `/permissions/${id}`,
      }),
      transformResponse: (response) =>
        response?.data?.permission ?? response?.permission ?? response?.data ?? response,
      providesTags: (result, error, id) => [{ type: 'PermissionCatalog', id }],
    }),

    createPermission: builder.mutation({
      query: (body) => ({
        url: '/permissions/store',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'PermissionCatalog', id: 'LIST' }, 'Permissions'],
    }),

    /** Updates permission row (name, guard_name, status). Not the role-page matrix. */
    updatePermissionRecord: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/permissions/${id}/update`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'PermissionCatalog', id },
        { type: 'PermissionCatalog', id: 'LIST' },
        'Permissions',
      ],
    }),

    deletePermissionById: builder.mutation({
      query: (id) => ({
        url: `/permissions/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'PermissionCatalog', id: 'LIST' }, 'Permissions'],
    }),

    // --- Roles catalog ---
    getRolesList: builder.query({
      query: (params = {}) => ({
        url: '/permissions/roles',
        params,
      }),
      transformResponse: (response) => unwrapPaginator(response),
      providesTags: (result) => listTags(result, 'RolesCatalog'),
    }),

    storeRoles: builder.mutation({
      query: (body) => ({
        url: '/permissions/roles/store',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'RolesCatalog', id: 'LIST' }, 'Permissions'],
    }),

    updateRoleRecord: builder.mutation({
      query: ({ roleId, ...body }) => ({
        url: `/permissions/roles/${roleId}/update`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (result, error, { roleId }) => [
        { type: 'RolesCatalog', id: roleId },
        { type: 'RolesCatalog', id: 'LIST' },
        'Permissions',
      ],
    }),

    deleteRole: builder.mutation({
      query: (roleId) => ({
        url: `/permissions/roles/${roleId}/delete`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'RolesCatalog', id: 'LIST' }, 'Permissions'],
    }),

    syncRolePermissionIds: builder.mutation({
      query: ({ roleId, permission_ids }) => ({
        url: `/permissions/roles/${roleId}/permissions`,
        method: 'PUT',
        body: { permission_ids },
      }),
      invalidatesTags: ['Permissions', { type: 'RolesCatalog', id: 'LIST' }],
    }),

    syncUserRoles: builder.mutation({
      query: ({ userId, role_ids }) => ({
        url: `/permissions/users/${userId}/roles`,
        method: 'PUT',
        body: { role_ids },
      }),
      invalidatesTags: ['Users', 'Permissions'],
    }),

    // --- Role × page matrix ---
    getRolePageAssociations: builder.query({
      query: () => ({
        url: '/permissions/role-page-assosiations',
      }),
      transformResponse: (response) => response?.data ?? response,
      providesTags: ['Permissions'],
    }),

    updatePermission: builder.mutation({
      query: (data) => ({
        url: '/permissions/update',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Permissions'],
    }),

    bulkUpdatePermissions: builder.mutation({
      query: (data) => ({
        url: '/permissions/bulk-update',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Permissions'],
    }),
  }),
});

export const {
  useGetPermissionsListQuery,
  useLazyGetPermissionByIdQuery,
  useCreatePermissionMutation,
  useUpdatePermissionRecordMutation,
  useDeletePermissionByIdMutation,
  useGetRolesListQuery,
  useStoreRolesMutation,
  useUpdateRoleRecordMutation,
  useDeleteRoleMutation,
  useSyncRolePermissionIdsMutation,
  useSyncUserRolesMutation,
  useGetRolePageAssociationsQuery,
  useUpdatePermissionMutation,
  useBulkUpdatePermissionsMutation,
} = permissionsApi;
