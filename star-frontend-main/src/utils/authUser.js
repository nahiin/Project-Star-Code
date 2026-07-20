import { AUTH_USER } from 'constants/AuthConstant';

/** Parsed `auth_user` from localStorage (includes `roles` from login). */
export function readStoredAuthUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function formatRoleSlug(slug) {
  const trimmed = String(slug).trim();
  if (!trimmed) return '';
  return trimmed
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** One role entry from API: string slug (`"admin"`) or object (`{ name: "Admin" }`). */
export function normalizeRoleLabel(role) {
  if (role == null) return '';
  if (typeof role === 'string') return formatRoleSlug(role);
  if (typeof role === 'object') {
    const label = role.name ?? role.title ?? role.label;
    if (label) return String(label);
    if (role.guard_name) return formatRoleSlug(role.guard_name);
  }
  return '';
}

/** `user.roles` from login / `auth_user` in localStorage. */
export function getUserRoleLabels(user) {
  if (!user || !Array.isArray(user.roles)) return [];
  return user.roles.map(normalizeRoleLabel).filter(Boolean);
}

export function getUserRoleDisplay(user) {
  return getUserRoleLabels(user).join(', ');
}
