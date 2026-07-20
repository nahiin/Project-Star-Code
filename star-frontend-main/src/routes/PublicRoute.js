import React from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AuthenticatedEntryRedirect from './AuthenticatedEntryRedirect';

function PublicRoute() {
  const { token } = useSelector((state) => state.auth);

  return token ? <AuthenticatedEntryRedirect /> : <Outlet />;
}

export default PublicRoute;
