import React from 'react';
import {
  Settings01Icon,
  Book01Icon,
  TeachingIcon,
  DashboardSquare01Icon,
  File01Icon,
  BookOpen01Icon,
} from '@hugeicons/core-free-icons';
import HugeIcon from 'components/util-components/HugeIcon';
import { API_ROUTE_NAME_TO_PATH, fallbackFeaturePath } from 'configs/ApiRouteMap';

/**
 * Map module name (from API) to Hugeicons. API icon field is ignored.
 */
const MODULE_NAME_TO_ICON = {
  system: Settings01Icon,
  session: Book01Icon,
  class: TeachingIcon,
  classes: TeachingIcon,
  subjects: BookOpen01Icon,
};
const DEFAULT_MODULE_ICON = DashboardSquare01Icon;

function getModuleIcon(moduleName) {
  const key = (moduleName || '').toString().toLowerCase();
  return MODULE_NAME_TO_ICON[key] || DEFAULT_MODULE_ICON;
}

/**
 * Returns a component that renders HugeIcon with the given icon, so MenuContent can use it like <Icon type={IconComponent} />.
 */
function makeIconComponent(IconSvg) {
  const Component = (props) => <HugeIcon icon={IconSvg} {...props} />;
  Component.displayName = 'MenuIcon';
  return Component;
}

function getPathForPage(page, routeName) {
  const path = routeName && API_ROUTE_NAME_TO_PATH[routeName];
  const method = page?.method || page?.method_name;
  if (path) return path;
  return fallbackFeaturePath(routeName, method);
}

/**
 * Build navigation tree from API menu (new shape: menu[].pages[]).
 * - Only pages with show_in_menu === true appear in the menu.
 * - Icons are mapped via Hugeicons by module name (API icon field ignored).
 * - RBAC: RequirePermission uses flattened permissions (all pages) to show 403 for non-allowed routes.
 */
export const buildNavigationFromApiMenu = (menu = []) => {
  return (menu || []).map((module) => {
    const moduleKey = `module-${module?.id ?? module?.name}`;
    const moduleIconSvg = getModuleIcon(module?.name);
    const moduleIcon = makeIconComponent(moduleIconSvg);

    const pages = (module?.pages || []).filter((page) => page?.show_in_menu === true);

    const submenu = pages.map((page) => {
      const routeName = page?.route_name;
      const method = page?.method || page?.method_name;
      const path = getPathForPage(page, routeName);
      const pageKey = `${moduleKey}-page-${page?.id ?? routeName ?? page?.name}`;

      return {
        key: pageKey,
        path,
        title: page?.name || routeName || 'Page',
        icon: makeIconComponent(File01Icon),
        breadcrumb: false,
        submenu: [],
        meta: {
          permission: routeName ? { routeName, method } : null,
        },
      };
    });

    return {
      key: moduleKey,
      path: '',
      title: module?.name || 'Module',
      icon: moduleIcon,
      breadcrumb: false,
      isGroupTitle: submenu.length > 0,
      submenu,
    };
  });
};
