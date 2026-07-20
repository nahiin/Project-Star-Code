import React, { useState } from 'react';
import { Table, Button, Modal, Form, Input, Switch, Tag, message, Dropdown, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, MoreOutlined } from '@ant-design/icons';
import {
  useGetPermissionsListQuery,
  useLazyGetPermissionByIdQuery,
  useCreatePermissionMutation,
  useUpdatePermissionRecordMutation,
  useDeletePermissionByIdMutation,
} from 'store/api/permissionsApi';

export default function PermissionsCatalogTab() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loadingEditId, setLoadingEditId] = useState(null);
  const [form] = Form.useForm();

  const [fetchPermissionById] = useLazyGetPermissionByIdQuery();

  const { data: listPayload, isLoading, refetch } = useGetPermissionsListQuery({
    page,
    per_page: pageSize,
  });

  const [createPermission, { isLoading: creating }] = useCreatePermissionMutation();
  const [updatePermissionRecord, { isLoading: updating }] = useUpdatePermissionRecordMutation();
  const [deletePermission, { isLoading: deleting }] = useDeletePermissionByIdMutation();

  const rows = Array.isArray(listPayload?.data) ? listPayload.data : [];
  const total = listPayload?.total ?? rows.length;
  const tablePage = listPayload?.current_page ?? page;
  const tablePageSize = listPayload?.per_page ?? pageSize;

  const openCreate = () => {
    setEditingId(null);
    form.resetFields();
    form.setFieldsValue({ status: true, guard_name: 'api', title: '', description: '' });
    setModalOpen(true);
  };

  const openEdit = async (record) => {
    setLoadingEditId(record.id);
    try {
      const perm = await fetchPermissionById(record.id).unwrap();
      setEditingId(perm.id);
      form.setFieldsValue({
        name: perm.name,
        title: perm.title ?? '',
        description: perm.description ?? '',
        guard_name: perm.guard_name ?? 'api',
        status: perm.status !== false,
      });
      setModalOpen(true);
    } catch (e) {
      message.error(e?.data?.message || e?.message || 'Failed to load permission');
    } finally {
      setLoadingEditId(null);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = { ...values, guard_name: form.getFieldValue('guard_name') ?? 'api' };
      if (editingId) {
        await updatePermissionRecord({ id: editingId, ...payload }).unwrap();
        message.success('Permission updated');
      } else {
        await createPermission(payload).unwrap();
        message.success('Permission created');
      }
      setModalOpen(false);
      refetch();
    } catch (e) {
      if (e?.errorFields) return;
      message.error(e?.data?.message || e?.message || 'Request failed');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 72 },
    { title: 'Name', dataIndex: 'name', ellipsis: true },
    { title: 'Title', dataIndex: 'title', ellipsis: true },
    { title: 'Description', dataIndex: 'description', ellipsis: true },
    { title: 'Guard', dataIndex: 'guard_name', width: 100 },
    {
      title: 'Status',
      dataIndex: 'status',
      width: 100,
      render: (v) => (v === false ? <Tag>Inactive</Tag> : <Tag color="green">Active</Tag>),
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
                key: 'delete',
                label: 'Delete',
                danger: true,
                icon: <DeleteOutlined />,
              },
            ],
            onClick: ({ key }) => {
              if (key === 'edit') void openEdit(record);
              if (key === 'delete') {
                Modal.confirm({
                  title: 'Delete this permission?',
                  okText: 'Delete',
                  okButtonProps: { danger: true, loading: deleting },
                  onOk: () => handleDelete(record.id),
                });
              }
            },
          }}
        >
          <Button
            type="text"
            aria-label="Open actions"
            icon={<MoreOutlined style={{ fontSize: 18 }} />}
            loading={loadingEditId === record.id}
          />
        </Dropdown>
      ),
    },
  ];

  const handleDelete = async (id) => {
    try {
      await deletePermission(id).unwrap();
      message.success('Permission deleted');
      refetch();
    } catch (e) {
      message.error(e?.data?.message || e?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Add permission
        </Button>
      </div>

      <Table
        rowKey="id"
        size="middle"
        loading={isLoading}
        columns={columns}
        dataSource={rows}
        scroll={{ x: 'max-content' }}
        pagination={{
          current: tablePage,
          pageSize: tablePageSize,
          total,
          showSizeChanger: true,
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
          },
        }}
      />

      <Modal
        title={editingId ? 'Edit permission' : 'Create permission'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={creating || updating}
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Required' }]}>
                <Input placeholder="permission.name" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="title" label="Title">
                <Input placeholder="Permission title" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} placeholder="Permission description" />
          </Form.Item>
          <Form.Item name="guard_name" label="Guard name" rules={[{ required: true }]}>
            <Input placeholder="api" disabled />
          </Form.Item>
          <Form.Item name="status" label="Active" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
