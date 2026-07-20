import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getDefaultAuthenticatedPath } from 'utils/navAccess';

function AuthenticatedEntryRedirect() {
  const permissions = useSelector((state) => state.auth.permissions);
  return <Navigate replace to={getDefaultAuthenticatedPath(permissions)} />;
}

export default AuthenticatedEntryRedirect;
