import React from 'react';

function AppRoute({ component: Component, routeKey, blankLayout: _blankLayout, ...props }) {
  return <Component {...props} />;
}

export default AppRoute;
