import React, { useState } from 'react';
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  Tag,
  Dropdown,
} from 'antd';
import dayjs from 'dayjs';
import { PlusOutlined, EditOutlined, DeleteOutlined, LinkOutlined, MoreOutlined } from '@ant-design/icons';
import {
  useGetRolesListQuery,
  useGetPermissionsListQuery,
  useStoreRolesMutation,
  useUpdateRoleRecordMutation,
  useDeleteRoleMutation,
  useSyncRolePermissionIdsMutation,
} from 'store/api/permissionsApi';

export default function RolesCatalogTab() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [syncRoleId, setSyncRoleId] = useState(null);
  const [form] = Form.useForm();
  const [syncForm] = Form.useForm();

  const { data: rolesPayload, isLoading, refetch } = useGetRolesListQuery({
    page,
    per_page: pageSize,
  });

  const { data: permissionsPayload } = useGetPermissionsListQuery({
    page: 1,
    per_page: 500,
  });

  const [storeRoles, { isLoading: storing }] = useStoreRolesMutation();
  const [updateRole, { isLoading: updating }] = useUpdateRoleRecordMutation();
  const [deleteRole, { isLoading: deleting }] = useDeleteRoleMutation();
  const [syncRolePermissions, { isLoading: syncing }] = useSyncRolePermissionIdsMutation();

  const roleRows = Array.isArray(rolesPayload?.data) ? rolesPayload.data : [];
  const rolesTotal = rolesPayload?.total ?? roleRows.length;
  const tablePage = rolesPayload?.current_page ?? page;
  const tablePageSize = rolesPayload?.per_page ?? pageSize;

  const permissionOptions = Array.isArray(permissionsPayload?.data)
    ? permissionsPayload.data.map((p) => ({
        label: `${p.name} (#${p.id})`,
        value: p.id,
      }))
    : [];

  const openCreateRole = () => {
    setEditingRoleId(null);
    form.resetFields();
    form.setFieldsValue({ guard_name: 'api', permission_ids: [], page_ids: [] });
    setRoleModalOpen(true);
  };

  const openEditRole = (record) => {
    setEditingRoleId(record.id);
    form.setFieldsValue({
      name: record.name,
      guard_name: record.guard_name,
    });
    setRoleModalOpen(true);
  };

  const submitRole = async () => {
    try {
      const values = await form.validateFields();
      const guardName = form.getFieldValue('guard_name') ?? 'api';
      if (editingRoleId) {
        await updateRole({ roleId: editingRoleId, name: values.name, guard_name: guardName }).unwrap();
        message.success('Role updated');
      } else {
        const pageIdsRaw = values.page_ids || [];
        const page_ids = pageIdsRaw.map((x) => Number(x)).filter((n) => !Number.isNaN(n));
        await storeRoles({
          name: values.name,
          guard_name: guardName,
          permission_ids: values.permission_ids || [],
          page_ids,
        }).unwrap();
        message.success('Role created');
      }
      setRoleModalOpen(false);
      refetch();
    } catch (e) {
      if (e?.errorFields) return;
      message.error(e?.data?.message || e?.message || 'Request failed');
    }
  };

  const handleDeleteRole = async (id) => {
    try {
      await deleteRole(id).unwrap();
      message.success('Role deleted');
      refetch();
    } catch (e) {
      message.error(e?.data?.message || e?.message || 'Delete failed');
    }
  };

  const openSync = (record) => {
    setSyncRoleId(record.id);
    syncForm.resetFields();
    const ids = Array.isArray(record.permissions)
      ? record.permissions.map((p) => p.id).filter((id) => id != null)
      : [];
    syncForm.setFieldsValue({ permission_ids: ids });
    setSyncModalOpen(true);
  };

  const submitSync = async () => {
    try {
      const values = await syncForm.validateFields();
      await syncRolePermissions({
        roleId: syncRoleId,
        permission_ids: values.permission_ids || [],
      }).unwrap();
      message.success('Role permissions synced');
      setSyncModalOpen(false);
      refetch();
    } catch (e) {
      if (e?.errorFields) return;
      message.error(e?.data?.message || e?.message || 'Sync failed');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 72 },
    { title: 'Name', dataIndex: 'name', ellipsis: true },
    { title: 'Guard', dataIndex: 'guard_name', width: 100 },
    {
      title: 'Permissions',
      key: 'permissions',
      ellipsis: true,
      render: (_, record) => {
        const perms = record.permissions;
        if (!Array.isArray(perms) || perms.length === 0) {
          return <span style={{ color: 'rgba(0,0,0,0.45)' }}>—</span>;
        }
        return (
          <Space size={[4, 4]} wrap>
            {perms.map((p) => (
              <Tag key={p.id}>{p.name}</Tag>
            ))}
          </Space>
        );
      },
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      width: 160,
      ellipsis: true,
      render: (v) => (v ? dayjs(v).format('YYYY-MM-DD HH:mm') : '—'),
    },
    {
      title: '',
      key: 'actions',
      width: 52,
      align: 'center',
      fixed: 'right',
      render: (_, record) => (
        <Dropdown
          trigger={['click']}
          menu={{
            items: [
              {
                key: 'edit',
                label: 'Edit',
                icon: <EditOutlined />,
              },
              {
                key: 'sync',
                label: 'Sync permissions',
                icon: <LinkOutlined />,
              },
              { type: 'divider' },
              {
                key: 'delete',
                label: 'Delete',
                danger: true,
                icon: <DeleteOutlined />,
              },
            ],
            onClick: ({ key }) => {
              if (key === 'edit') openEditRole(record);
              if (key === 'sync') openSync(record);
              if (key === 'delete') {
                Modal.confirm({
                  title: 'Delete this role?',
                  okText: 'Delete',
                  okButtonProps: { danger: true, loading: deleting },
                  onOk: () => handleDeleteRole(record.id),
                });
              }
            },
          }}
        >
          <Button type="text" aria-label="Open actions" icon={<MoreOutlined style={{ fontSize: 18 }} />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreateRole}>
          Add role
        </Button>
      </div>

      <Table
        rowKey="id"
        size="middle"
        loading={isLoading}
        columns={columns}
        dataSource={roleRows}
        scroll={{ x: 'max-content' }}
        pagination={{
          current: tablePage,
          pageSize: tablePageSize,
          total: rolesTotal,
          showSizeChanger: true,
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
          },
        }}
      />

      <Modal
        title={editingRoleId ? 'Edit role' : 'Create role'}
        open={roleModalOpen}
        onCancel={() => setRoleModalOpen(false)}
        onOk={submitRole}
        confirmLoading={storing || updating}
        destroyOnClose
        width={520}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder="Role name" />
          </Form.Item>
          <Form.Item name="guard_name" label="Guard name" rules={[{ required: true }]} initialValue="api">
            <Input placeholder="api" disabled={!editingRoleId} />
          </Form.Item>
          {!editingRoleId ? (
            <>
              <Form.Item name="permission_ids" label="Permission IDs (optional)">
                <Select
                  mode="multiple"
                  allowClear
                  placeholder="Attach permissions"
                  options={permissionOptions}
                  optionFilterProp="label"
                />
              </Form.Item>
              <Form.Item name="page_ids" label="Page IDs (optional)">
                <Select mode="tags" placeholder="Numeric page ids" tokenSeparators={[',']} />
              </Form.Item>
            </>
          ) : null}
        </Form>
      </Modal>

      <Modal
        title="Sync role permissions"
        open={syncModalOpen}
        onCancel={() => setSyncModalOpen(false)}
        onOk={submitSync}
        confirmLoading={syncing}
        destroyOnClose
        width={520}
      >
        <Form form={syncForm} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item name="permission_ids" label="Permissions">
            <Select mode="multiple" options={permissionOptions} optionFilterProp="label" placeholder="Choose permissions" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
