import React, { useState, useMemo } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Tag, Popconfirm, message, notification, Alert, DatePicker, Spin } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import debounce from 'lodash/debounce';
import FormArea from '@engine/Form/FormArea';
import styled from '@emotion/styled';
import moment from 'moment';
import {
  useGetSessionsQuery,
  useCreateSessionMutation,
  useUpdateSessionMutation,
  useDeleteSessionMutation,
} from 'store/api/sessionsApi';

const { Option } = Select;
const { TextArea } = Input;

const StyledTable = styled(Table)`
  .ant-table {
    border-radius: 0 !important;
  }
  .ant-table-container {
    border-radius: 0 !important;
  }
  .ant-table-thead > tr > th:first-child {
    border-top-left-radius: 0 !important;
  }
  .ant-table-thead > tr > th:last-child {
    border-top-right-radius: 0 !important;
  }
  .ant-table-thead > tr > th {
    background-color: #DE9814 !important;
    color: #ffffff !important;
    font-weight: 600;
    padding: 8px 12px !important;
  }
  .ant-table-tbody > tr > td {
    padding: 8px 12px !important;
  }
  .ant-table-thead > tr > th:hover {
    background-color: #e8ab3a !important;
  }
`;

export function Sessions() {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [listSearch, setListSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const debouncedSetListSearch = useMemo(
    () =>
      debounce((value) => {
        setListSearch(value || '');
        setPagination((p) => ({ ...p, current: 1 }));
      }, 300),
    []
  );

  const handleSearchChange = (e) => {
    const v = e.target.value;
    setSearchInput(v);
    debouncedSetListSearch(v);
  };

  const { data, isLoading, error, refetch } = useGetSessionsQuery({
    page: pagination.current,
    per_page: pagination.pageSize,
    search: listSearch || undefined,
  });

  const [createSession, { isLoading: isCreating }] = useCreateSessionMutation();
  const [updateSession, { isLoading: isUpdating }] = useUpdateSessionMutation();
  const [deleteSession, { isLoading: isDeleting }] = useDeleteSessionMutation();

  // API returns { success, message, data: { current_page, data: [...], per_page, total } } or { data: [...], meta: {} }
  const rawData = data?.data;
  const tableData = Array.isArray(rawData?.data) ? rawData.data : (Array.isArray(rawData) ? rawData : []);
  const paginationMeta = rawData && !Array.isArray(rawData) ? rawData : data?.meta;
  const paginationConfig = paginationMeta
    ? {
        current: paginationMeta.current_page ?? pagination.current,
        pageSize: paginationMeta.per_page ?? pagination.pageSize,
        total: paginationMeta.total ?? 0,
        showSizeChanger: true,
        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} sessions`,
      }
    : false;

  const handleAdd = () => {
    setEditingSession(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingSession(record);
    form.setFieldsValue({
      name: record.name,
      session_code: record.session_code,
      description: record.description,
      start_date: record.start_date ? moment(record.start_date) : null,
      end_date: record.end_date ? moment(record.end_date) : null,
      status: record.status,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteSession(id).unwrap();
      message.success('Session deleted successfully');
      refetch();
    } catch (err) {
      const errorData = err?.data || err;
      if (errorData?.errors) {
        const errorMessages = Object.values(errorData.errors).flat().join(', ');
        notification.error({
          message: errorData.message || 'Validation failed',
          description: errorMessages,
          duration: 5,
        });
      } else {
        message.error(errorData?.message || 'Failed to delete session');
      }
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        ...values,
        start_date: values.start_date ? values.start_date.format('YYYY-MM-DD HH:mm:ss') : undefined,
        end_date: values.end_date ? values.end_date.format('YYYY-MM-DD HH:mm:ss') : undefined,
      };

      if (editingSession) {
        await updateSession({ id: editingSession.id, ...payload }).unwrap();
        message.success('Session updated successfully');
      } else {
        await createSession(payload).unwrap();
        message.success('Session created successfully');
      }

      setIsModalVisible(false);
      form.resetFields();
      setEditingSession(null);
      refetch();
    } catch (err) {
      const errorData = err?.data || err;

      if (errorData?.errors) {
        const fieldErrors = [];
        const errorMessages = [];

        Object.keys(errorData.errors).forEach((field) => {
          const fieldErrorMessages = errorData.errors[field];
          if (Array.isArray(fieldErrorMessages) && fieldErrorMessages.length > 0) {
            fieldErrors.push({ name: field, errors: fieldErrorMessages });
            errorMessages.push(...fieldErrorMessages);
          }
        });

        if (fieldErrors.length > 0) form.setFields(fieldErrors);
        notification.error({
          message: errorData.message || 'Validation failed',
          description: errorMessages.join(', '),
          duration: 5,
        });
      } else {
        message.error(errorData?.message || `Failed to ${editingSession ? 'update' : 'create'} session`);
      }
    }
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingSession(null);
  };

  const handleTableChange = (newPagination) => {
    setPagination({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    });
  };

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Session Code', dataIndex: 'session_code', key: 'session_code' },
    { title: 'Description', dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: 'Start Date',
      dataIndex: 'start_date',
      key: 'start_date',
      render: (text) => (text ? moment(text).format('YYYY-MM-DD') : 'N/A'),
    },
    {
      title: 'End Date',
      dataIndex: 'end_date',
      key: 'end_date',
      render: (text) => (text ? moment(text).format('YYYY-MM-DD') : 'N/A'),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const color = status === 'active' ? 'green' : 'red';
        return <Tag color={color}>{status ? String(status).toUpperCase() : 'N/A'}</Tag>;
      },
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text) => (text ? moment(text).format('YYYY-MM-DD HH:mm') : 'N/A'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button type="primary" icon={<EditOutlined />} size="small" onClick={() => handleEdit(record)}>
            Edit
          </Button>
          <Popconfirm
            title="Are you sure you want to delete this session?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ loading: isDeleting }}
          >
            <Button type="primary" danger icon={<DeleteOutlined />} size="small">
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <FormArea mainTitle="Sessions Management">
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <Input.Search
            placeholder="Search sessions..."
            allowClear
            value={searchInput}
            onChange={handleSearchChange}
            style={{ width: 280 }}
            size="small"
            suffix={isLoading ? <Spin size="small" /> : null}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} size="small">
            Add New Session
          </Button>
        </div>

        <StyledTable
          columns={columns}
          dataSource={tableData}
          rowKey="id"
          loading={isLoading}
          pagination={paginationConfig}
          onChange={handleTableChange}
          scroll={{ x: 'max-content' }}
          bordered
          size="small"
        />

        {error && (
          <Alert
            type="error"
            message="Error loading sessions"
            description={error?.data?.message || error?.message || 'Unknown error'}
            showIcon
            closable
            style={{ marginTop: 16 }}
          />
        )}
      </FormArea>

      <Modal
        title={editingSession ? 'Edit Session' : 'Add New Session'}
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        confirmLoading={isCreating || isUpdating}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ status: 'active' }}
        >
          <Form.Item
            name="name"
            label="Name"
            rules={[
              { required: true, message: 'Please enter session name' },
              { min: 2, message: 'Name must be at least 2 characters' },
            ]}
          >
            <Input placeholder="Enter session name" />
          </Form.Item>

          <Form.Item
            name="session_code"
            label="Session Code"
            rules={[
              { required: true, message: 'Please enter session code' },
              { min: 2, message: 'Code must be at least 2 characters' },
            ]}
          >
            <Input placeholder="Enter session code" />
          </Form.Item>

          <Form.Item name="description" label="Description" rules={[{ required: false }]}>
            <TextArea rows={3} placeholder="Enter session description" />
          </Form.Item>

          <Form.Item
            name="start_date"
            label="Start Date & Time"
            rules={[{ required: true, message: 'Please select start date and time' }]}
          >
            <DatePicker
              showTime
              format="YYYY-MM-DD HH:mm:ss"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item
            name="end_date"
            label="End Date & Time"
            rules={[{ required: true, message: 'Please select end date and time' }]}
          >
            <DatePicker
              showTime
              format="YYYY-MM-DD HH:mm:ss"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Please select status' }]}>
            <Select placeholder="Select status">
              <Option value="active">Active</Option>
              <Option value="inactive">Inactive</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

export default Sessions;
