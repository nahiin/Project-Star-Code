import React, { lazy, Suspense, memo, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import Loading from 'components/shared-components/Loading';
import { lightTheme, darkTheme } from 'configs/ThemeConfig';
import { resources } from 'lang';
import useBodyClass from 'utils/hooks/useBodyClass';
import { getUnauthorizedPath } from 'utils/navAccess';
import { isRouteAccessDenied, routeUsesBlankLayout } from 'utils/routeAccess';
import Routes from 'routes';

const AppLayout = lazy(() => import('./AppLayout'));
const AuthLayout = lazy(() => import('./AuthLayout'));

function LayoutShell({ children, Layout }) {
  return (
    <Suspense fallback={<Loading cover="content" />}>
      <Layout>{children}</Layout>
    </Suspense>
  );
}

function Layouts() {
  const location = useLocation();
  const token = useSelector((state) => state.auth.token);
  const permissions = useSelector((state) => state.auth.permissions);

  const locale = useSelector((state) => state.theme.locale);
  const direction = useSelector((state) => state.theme.direction);
  const currentTheme = useSelector((state) => state.theme.currentTheme);
  const currentAppLocale = resources[locale];

  const isBlankLayout = useMemo(
    () => routeUsesBlankLayout(location.pathname),
    [location.pathname],
  );

  const accessDenied = useMemo(
    () => token && isRouteAccessDenied(location.pathname, permissions),
    [token, location.pathname, permissions],
  );

  useBodyClass(`dir-${direction}`);

  const themeConfig = currentTheme === 'light' ? { ...lightTheme } : { ...darkTheme };

  const provider = (content) => (
    <ConfigProvider theme={themeConfig} direction={direction} locale={currentAppLocale.antd}>
      {content}
    </ConfigProvider>
  );

  if (accessDenied) {
    return provider(<Navigate to={getUnauthorizedPath()} replace />);
  }

  const Layout = token && !isBlankLayout ? AppLayout : AuthLayout;

  return provider(
    <LayoutShell Layout={Layout}>
      <Routes />
    </LayoutShell>,
  );
}

export default memo(Layouts);
