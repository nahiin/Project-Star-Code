import React from 'react';
import { Tabs } from 'antd';
import FormArea from '@engine/Form/FormArea';
import PermissionMatrixTab from './PermissionMatrixTab';
import PermissionsCatalogTab from './PermissionsCatalogTab';
import RolesCatalogTab from './RolesCatalogTab';

export default function RolesPermissions() {
  return (
    <FormArea mainTitle="Roles & Permissions">
      <Tabs
        defaultActiveKey="matrix"
        items={[
          {
            key: 'matrix',
            label: 'Role & page matrix',
            children: <PermissionMatrixTab />,
          },
          {
            key: 'permissions',
            label: 'Permissions',
            children: <PermissionsCatalogTab />,
          },
          {
            key: 'roles',
            label: 'Roles',
            children: <RolesCatalogTab />,
          },
        ]}
      />
    </FormArea>
  );
}
