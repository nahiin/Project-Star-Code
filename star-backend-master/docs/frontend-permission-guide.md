# Frontend Permission Integration Guide

This project now supports frontend-managed permissions without depending on package permission APIs.

## Flow

1. Create a permission.
2. Assign one or more permissions to a role.
3. Assign one or more roles to a user.
4. The middleware checks active role permissions first.
5. If no frontend-managed permission exists for a route, the old module/submodule/page permission system is used as a fallback.

## Permission Naming

Use lowercase dot keys:

```text
class.index
class.show
class.store
class.update
class.destroy
subject.index
session.store
permission.manage
```

The middleware automatically checks:

- Explicit middleware key, if a route passes one
- Route name, if a route has one
- `controller.method`, such as `class.index`

Only active permissions grant access. If a matching assigned permission exists but `status=false`, access is denied.

## Endpoints

All endpoints require the normal API bearer token.

### Permissions

```http
GET    /api/v1/permissions
POST   /api/v1/permissions/store
GET    /api/v1/permissions/{permission}
PUT    /api/v1/permissions/{permission}/update
DELETE /api/v1/permissions/{permission}/delete
```

Create/update payload:

```json
{
  "name": "class.index",
  "guard_name": "api",
  "status": true
}
```

### Roles

```http
GET    /api/v1/permissions/roles
POST   /api/v1/permissions/roles/store
PUT    /api/v1/permissions/roles/{role}/update
DELETE /api/v1/permissions/roles/{role}/delete
PUT    /api/v1/permissions/roles/{role}/permissions
```

Sync role permissions payload:

```json
{
  "permission_ids": [1, 2, 3]
}
```

The existing page matrix payloads still work through:

```http
GET  /api/v1/permissions/role-page-assosiations
POST /api/v1/permissions/update
POST /api/v1/permissions/bulk-update
```

### User Roles

```http
PUT /api/v1/permissions/users/{user}/roles
```

Payload:

```json
{
  "role_ids": [1, 2]
}
```

## Rollback To The Old System

No old tables or routes were removed. To return to the module/submodule/page-only system, stop creating dynamic permissions and keep using `role_pages`, `usergroups`, and the existing matrix endpoints. The middleware will continue to fall back to that system when no matching dynamic permission is assigned.
