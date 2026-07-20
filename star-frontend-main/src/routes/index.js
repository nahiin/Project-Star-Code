import React from 'react';
import { Routes as RouterRoutes, Route } from 'react-router-dom';
import { protectedRoutes, publicRoutes } from 'configs/RoutesConfig';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';
import AppRoute from './AppRoute';
import RequirePermission from './RequirePermission';
import AuthenticatedEntryRedirect from './AuthenticatedEntryRedirect';
import NotFound from 'views/app-views/not-found';

function Routes() {
  return (
    <RouterRoutes>
      <Route path="/" element={<ProtectedRoute />}>
        <Route path="/" element={<AuthenticatedEntryRedirect />} />
        {protectedRoutes.map((route, index) => (
          <Route
            key={route.key + index}
            path={route.path}
            element={
              <RequirePermission routeKey={route.key} permission={route.meta?.permission}>
                <AppRoute
                  routeKey={route.key}
                  component={route.component}
                  {...route.meta}
                />
              </RequirePermission>
            }
          />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/" element={<PublicRoute />}>
        {publicRoutes.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={
              <AppRoute
                routeKey={route.key}
                component={route.component}
                {...route.meta}
              />
            }
          />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </RouterRoutes>
  );
}

export default Routes;
