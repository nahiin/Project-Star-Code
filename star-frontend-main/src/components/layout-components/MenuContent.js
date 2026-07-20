import React, { useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Grid } from 'antd';
import navigationConfig from 'configs/NavigationConfig';
import { useSelector, useDispatch } from 'react-redux';
import { filterNavigationByPermissions } from 'utils/rbac';
import { SIDE_NAV_LIGHT, NAV_TYPE_SIDE } from 'constants/ThemeConstant';
import utils from 'utils';
import { onMobileNavToggle } from 'store/slices/themeSlice';
import Icon from '../util-components/Icon';
import IntlMessage from '../util-components/IntlMessage';

const { useBreakpoint } = Grid;

const setLocale = (localeKey, isLocaleOn = true) =>
  isLocaleOn ? <IntlMessage id={localeKey} /> : localeKey.toString();

/** Walk nav tree; return menu keys from root → selected item (for openKeys use all but the leaf). */
function findMenuKeyPath(navItems, targetKey, ancestors = []) {
  for (const item of navItems || []) {
    if (item.key === targetKey) {
      return [...ancestors, item.key];
    }
    if (item.submenu?.length) {
      const found = findMenuKeyPath(item.submenu, targetKey, [...ancestors, item.key]);
      if (found) return found;
    }
  }
  return null;
}

function getOpenKeysForSelectedItem(navTree, selectedKey) {
  const path = findMenuKeyPath(navTree, selectedKey);
  if (!path || path.length <= 1) return [];
  return path.slice(0, -1);
}

/** Flatten nav tree to menu `key` → route `path` (only entries with a real path). */
function collectMenuPaths(navItem, acc = {}) {
  (navItem || []).forEach((nav) => {
    if (nav.path) acc[nav.key] = nav.path;
    if (nav.submenu?.length) collectMenuPaths(nav.submenu, acc);
  });
  return acc;
}

function MenuItem({ title, icon }) {
  return (
    <div
      className="menu-item-label"
      style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative', minWidth: 0 }}
    >
      {icon && (
        <div className="menu-item-icon" style={{ display: 'flex', alignItems: 'center' }}>
          <Icon type={icon} size={22} />
        </div>
      )}
      <div className="menu-item-text" style={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: 1 }}>
        {setLocale(title)}
      </div>
    </div>
  );
}

const getSideNavMenuItem = (navItem) =>
  (navItem || []).map((nav) => {
    const hasChildren = (nav.submenu || []).length > 0;
    return {
      key: nav.key,
      label: <MenuItem title={nav.title} icon={nav.icon} />,
      ...(hasChildren ? { children: getSideNavMenuItem(nav.submenu || []) } : {}),
    };
  });

const getTopNavMenuItem = (navItem) =>
  (navItem || []).map((nav) => ({
    key: nav.key,
    label: <MenuItem title={nav.title} icon={nav.icon} />,
    ...((nav.submenu || []).length > 0
      ? { children: getTopNavMenuItem(nav.submenu || []) }
      : {}),
  }));

function SideNavContent(props) {
  const { routeInfo, hideGroupTitle, sideNavTheme = SIDE_NAV_LIGHT, navCollapsed } = props;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const screens = utils.getBreakPoint(useBreakpoint());
  const isMobile = screens.length > 0 && !screens.includes('lg');

  const permissions = useSelector((state) => state.auth.permissions);
  const navTree = useMemo(
    () => filterNavigationByPermissions(navigationConfig, permissions),
    [permissions],
  );
  const menuItems = useMemo(() => getSideNavMenuItem(navTree), [navTree]);
  const pathByKey = useMemo(() => collectMenuPaths(navTree), [navTree]);

  const [openKeys, setOpenKeys] = React.useState([]);

  React.useEffect(() => {
    setOpenKeys(getOpenKeysForSelectedItem(navTree, routeInfo?.key));
  }, [routeInfo?.key, navTree]);

  const onOpenChange = (keys) => {
    setOpenKeys(keys);
  };

  const onMenuClick = useCallback(
    ({ key }) => {
      const path = pathByKey[key];
      if (!path) return;
      navigate(path);
      if (isMobile) {
        dispatch(onMobileNavToggle(false));
      }
    },
    [pathByKey, navigate, dispatch, isMobile],
  );

  return (
    <Menu
      mode="inline"
      theme={sideNavTheme === SIDE_NAV_LIGHT ? 'light' : 'dark'}
      inlineIndent={22}
      inlineCollapsed={navCollapsed}
      style={{ height: '100%', borderInlineEnd: 0 }}
      selectedKeys={[routeInfo?.key].filter(Boolean)}
      openKeys={navCollapsed ? [] : openKeys}
      onOpenChange={onOpenChange}
      onClick={onMenuClick}
      className={`side-nav-menu ${hideGroupTitle ? 'hide-group-title' : ''}`}
      items={menuItems}
    />
  );
}

function TopNavContent() {
  const topNavColor = useSelector((state) => state.theme.topNavColor);
  const navigate = useNavigate();

  const permissions = useSelector((state) => state.auth.permissions);
  const navTree = useMemo(
    () => filterNavigationByPermissions(navigationConfig, permissions),
    [permissions],
  );
  const menuItems = useMemo(() => getTopNavMenuItem(navTree), [navTree]);
  const pathByKey = useMemo(() => collectMenuPaths(navTree), [navTree]);

  const onMenuClick = useCallback(
    ({ key }) => {
      const path = pathByKey[key];
      if (path) navigate(path);
    },
    [pathByKey, navigate],
  );

  return (
    <Menu
      mode="horizontal"
      style={{ backgroundColor: topNavColor }}
      items={menuItems}
      onClick={onMenuClick}
    />
  );
}

function MenuContent(props) {
  return props.type === NAV_TYPE_SIDE ? (
    <SideNavContent {...props} />
  ) : (
    <TopNavContent {...props} />
  );
}

export default MenuContent;
