import { APP_PREFIX_PATH, AUTHENTICATED_ENTRY } from 'configs/AppConfig';

/** Default landing route after login — dashboard is open to all authenticated users. */
export function getDefaultAuthenticatedPath() {
  return AUTHENTICATED_ENTRY;
}

export function getUnauthorizedPath() {
  return `${APP_PREFIX_PATH}/unauthorized`;
}
