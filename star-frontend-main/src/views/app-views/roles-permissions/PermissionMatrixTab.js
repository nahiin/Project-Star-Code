import React, { useState, useMemo, useEffect } from 'react';
import { Table, Checkbox, Spin, Alert, message, notification, Space, Button, Typography } from 'antd';
import { ReloadOutlined, SettingOutlined, SafetyOutlined, BookOutlined } from '@ant-design/icons';
import styled from '@emotion/styled';
import {
  useGetRolePageAssociationsQuery,
  useUpdatePermissionMutation,
  useBulkUpdatePermissionsMutation,
} from 'store/api/permissionsApi';

const { Text } = Typography;

const getIcon = (iconName) => {
  const iconMap = {
    cog: SettingOutlined,
    shield: SafetyOutlined,
    book: BookOutlined,
    chalkboard: BookOutlined,
  };
  const IconComponent = iconMap[iconName?.toLowerCase()] || SettingOutlined;
  return <IconComponent />;
};

const StyledTable = styled(Table)`
  .ant-table {
    border-radius: 0 !important;
  }

  .ant-table-thead > tr > th {
    background-color: #f5f5f5 !important;
    font-weight: 600;
    padding: 8px 12px !important;
    text-align: center;
  }

  .ant-table-tbody > tr > td {
    padding: 8px 12px !important;
  }

  .ant-table-tbody > tr:hover > td {
    background-color: #fafafa;
  }
`;

const ModuleHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
`;

const SubmoduleHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  font-size: 14px;
  color: #666;
  margin-left: 24px;
  margin-top: 12px;
  margin-bottom: 8px;
`;

const PageRow = styled.div`
  margin-left: 48px;
  padding: 4px 0;
`;

function normalizePageIds(pageIds) {
  if (!pageIds) return [];
  if (Array.isArray(pageIds)) return pageIds.filter((id) => typeof id === 'number');
  if (typeof pageIds === 'object')
    return Object.values(pageIds).filter((id) => typeof id === 'number');
  return [];
}

export default function PermissionMatrixTab() {
  const [selectedPermissions, setSelectedPermissions] = useState({});
  const [pendingUpdates, setPendingUpdates] = useState({});

  const { data, isLoading, isFetching, error, refetch } = useGetRolePageAssociationsQuery();
  const [updatePermission, { isLoading: isUpdating }] = useUpdatePermissionMutation();
  const [bulkUpdatePermissions, { isLoading: isBulkUpdating }] = useBulkUpdatePermissionsMutation();

  useEffect(() => {
    if (data?.roles && data?.modules) {
      const initial = {};
      data.roles.forEach((role) => {
        const ids = normalizePageIds(role.page_ids);
        ids.forEach((pageId) => {
          const key = `${role.id}-${pageId}`;
          initial[key] = true;
        });
      });
      setSelectedPermissions(initial);
      setPendingUpdates({});
    }
  }, [data]);

  const handlePermissionChange = async (roleId, pageId, checked) => {
    const key = `${roleId}-${pageId}`;

    setSelectedPermissions((prev) => ({
      ...prev,
      [key]: checked,
    }));

    setPendingUpdates((prev) => ({
      ...prev,
      [key]: { roleId, pageId, allowed: checked },
    }));

    try {
      await updatePermission({
        role_id: roleId,
        page_id: pageId,
        allowed: checked,
      }).unwrap();

      setPendingUpdates((prev) => {
        const newPending = { ...prev };
        delete newPending[key];
        return newPending;
      });

      refetch();
    } catch (err) {
      setSelectedPermissions((prev) => ({
        ...prev,
        [key]: !checked,
      }));

      setPendingUpdates((prev) => {
        const newPending = { ...prev };
        delete newPending[key];
        return newPending;
      });

      const errorData = err?.data || err;
      notification.error({
        message: 'Failed to update permission',
        description: errorData?.message || 'An error occurred while updating the permission',
        duration: 5,
      });
    }
  };

  const handleBulkUpdate = async (roleId, pageIds, allowed) => {
    try {
      await bulkUpdatePermissions({
        role_id: roleId,
        page_ids: pageIds,
        allowed,
      }).unwrap();

      const updates = {};
      pageIds.forEach((pageId) => {
        const key = `${roleId}-${pageId}`;
        updates[key] = allowed;
      });

      setSelectedPermissions((prev) => ({
        ...prev,
        ...updates,
      }));

      message.success(`Bulk update successful for ${pageIds.length} page(s)`);
      refetch();
    } catch (err) {
      const errorData = err?.data || err;
      notification.error({
        message: 'Failed to bulk update permissions',
        description: errorData?.message || 'An error occurred while updating permissions',
        duration: 5,
      });
    }
  };

  const handleSelectAllForRole = (roleId, pageIds, checked) => {
    handleBulkUpdate(roleId, pageIds, checked);
  };

  const roles = data?.roles || [];
  const modules = Array.isArray(data?.modules) ? data.modules : [];

  const allPageIds = useMemo(() => {
    const ids = [];
    modules.forEach((module) => {
      module.submodules?.forEach((submodule) => {
        submodule.pages?.forEach((page) => {
          ids.push(page.id);
        });
      });
    });
    return ids;
  }, [modules]);

  const columns = [
    {
      title: 'Module / Submodule / Page',
      dataIndex: 'name',
      key: 'name',
      width: '40%',
      render: (text, record) => {
        if (record.type === 'module') {
          return (
            <ModuleHeader>
              <span style={{ marginRight: 8 }}>{record.icon && getIcon(record.icon)}</span>
              {record.display_name || record.name}
            </ModuleHeader>
          );
        }
        if (record.type === 'submodule') {
          return (
            <SubmoduleHeader>
              <span style={{ marginRight: 8 }}>{record.icon && getIcon(record.icon)}</span>
              {record.display_name || record.name}
            </SubmoduleHeader>
          );
        }
        return <PageRow>{record.name}</PageRow>;
      },
    },
    ...roles.map((role) => ({
      title: (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>{role.name}</div>
          <Button
            size="small"
            type="link"
            onClick={() => handleSelectAllForRole(role.id, allPageIds, true)}
            style={{ fontSize: '11px', padding: 0 }}
          >
            Select All
          </Button>
          {' / '}
          <Button
            size="small"
            type="link"
            onClick={() => handleSelectAllForRole(role.id, allPageIds, false)}
            style={{ fontSize: '11px', padding: 0 }}
          >
            Deselect All
          </Button>
        </div>
      ),
      key: `role-${role.id}`,
      align: 'center',
      width: `${60 / Math.max(roles.length, 1)}%`,
      render: (text, record) => {
        if (record.type === 'module' || record.type === 'submodule') {
          return null;
        }
        const pageId = record.id;
        const key = `${role.id}-${pageId}`;
        const isChecked = selectedPermissions[key] || false;
        const isPending = pendingUpdates[key] !== undefined;

        return (
          <Checkbox
            checked={isChecked}
            onChange={(e) => handlePermissionChange(role.id, pageId, e.target.checked)}
            disabled={isPending || isUpdating}
          />
        );
      },
    })),
  ];

  const tableData = useMemo(() => {
    const rows = [];
    modules.forEach((module) => {
      rows.push({
        key: `module-${module.id}`,
        id: module.id,
        name: module.name,
        display_name: module.display_name,
        icon: module.icon,
        type: 'module',
      });

      const submodules = module.submodules || [];
      submodules.forEach((submodule) => {
        rows.push({
          key: `submodule-${submodule.id}`,
          id: submodule.id,
          name: submodule.name,
          display_name: submodule.display_name,
          icon: submodule.icon,
          type: 'submodule',
        });

        const pages = submodule.pages || [];
        pages.forEach((page) => {
          rows.push({
            key: `page-${page.id}`,
            id: page.id,
            name: page.name,
            type: 'page',
          });
        });
      });
    });
    return rows;
  }, [modules]);

  const hasPages = tableData.some((row) => row.type === 'page');

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>Loading permissions...</div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        type="error"
        message="Error loading permissions"
        description={error?.data?.message || error?.message || 'Unknown error occurred'}
        showIcon
        closable
        action={
          <Button size="small" onClick={() => refetch()}>
            Retry
          </Button>
        }
      />
    );
  }

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text type="secondary">
          Manage page permissions for each role. Changes are saved automatically.
        </Text>
        <Button icon={<ReloadOutlined />} onClick={() => refetch()} loading={isLoading || isFetching}>
          Refresh
        </Button>
      </div>

      {!hasPages && tableData.length > 0 ? (
        <Alert
          type="info"
          message="No pages to manage"
          description="The API returned modules but no submodules or pages. When your backend returns modules with submodules and pages, the permission matrix will appear here."
          showIcon
        />
      ) : null}
      <StyledTable
        columns={columns}
        dataSource={tableData}
        rowKey="key"
        pagination={false}
        bordered
        size="small"
        loading={isLoading || isFetching || isUpdating || isBulkUpdating}
        locale={!hasPages && tableData.length > 0 ? { emptyText: 'No pages in response' } : undefined}
      />

      {Object.keys(pendingUpdates).length > 0 && (
        <Alert
          type="info"
          message="Saving changes..."
          description="Please wait while permissions are being updated."
          showIcon
        />
      )}
    </Space>
  );
}
