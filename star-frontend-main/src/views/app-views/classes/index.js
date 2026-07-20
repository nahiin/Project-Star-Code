import React, { useState, useMemo } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Tag, Popconfirm, message, notification, Alert, Spin } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, LinkOutlined } from '@ant-design/icons';
import debounce from 'lodash/debounce';
import FormArea from '@engine/Form/FormArea';
import styled from '@emotion/styled';
import {
  useGetClassesQuery,
  useCreateClassMutation,
  useUpdateClassMutation,
  useDeleteClassMutation,
  useAssignSubjectsToClassMutation,
} from 'store/api/classesApi';
import { useGetSessionsQuery } from 'store/api/sessionsApi';
import { useGetSubjectsQuery } from 'store/api/subjectsApi';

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

export function Classes() {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [sessionSearch, setSessionSearch] = useState('');
  const [listSearch, setListSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assigningClass, setAssigningClass] = useState(null);
  const [assignForm] = Form.useForm();

  const debouncedSetSessionSearch = useMemo(
    () => debounce((value) => setSessionSearch(value || ''), 300),
    []
  );

  const debouncedSetListSearch = useMemo(
    () =>
      debounce((value) => {
        setListSearch(value || '');
        setPagination((p) => ({ ...p, current: 1 }));
      }, 300),
    []
  );

  const handleListSearchChange = (e) => {
    const v = e.target.value;
    setSearchInput(v);
    debouncedSetListSearch(v);
  };

  // Sessions for dropdown (with search param)
  const { data: sessionsData } = useGetSessionsQuery({
    search: sessionSearch || undefined,
    per_page: 100,
  });

  const sessionOptions = useMemo(() => {
    const raw = sessionsData?.data ?? sessionsData;
    const list = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.data)
        ? raw.data
        : Array.isArray(raw?.sessions)
          ? raw.sessions
          : [];
    return list.map((s) => ({
      value: s.id,
      label: s.name || s.title || `Session #${s.id}`,
    }));
  }, [sessionsData]);

  // RTK Query hooks
  const { data, isLoading, error, refetch } = useGetClassesQuery({
    page: pagination.current,
    per_page: pagination.pageSize,
    search: listSearch || undefined,
  });

  const [createClass, { isLoading: isCreating }] = useCreateClassMutation();
  const [updateClass, { isLoading: isUpdating }] = useUpdateClassMutation();
  const [deleteClass, { isLoading: isDeleting }] = useDeleteClassMutation();
  const [assignSubjectsToClass, { isLoading: isAssigningSubjects }] = useAssignSubjectsToClassMutation();

  const sessionIdForAssign = assigningClass?.session_id ?? assigningClass?.session?.id;

  const { data: subjectsData } = useGetSubjectsQuery(
    {
      page: 1,
      per_page: 500,
      direction: 'asc',
    },
    { skip: !assignModalOpen }
  );

  const subjectOptions = useMemo(() => {
    const list = subjectsData?.data ?? [];
    if (!Array.isArray(list)) return [];
    const filtered = sessionIdForAssign
      ? list.filter((s) => (s.session_id ?? s.session?.id) === sessionIdForAssign)
      : list;
    return filtered.map((s) => ({
      value: s.id,
      label: `${s.name}${s.subject_code ? ` (${s.subject_code})` : ''}`,
    }));
  }, [subjectsData, sessionIdForAssign]);

  const handleAdd = () => {
    setEditingClass(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingClass(record);
    form.setFieldsValue({
      name: record.name,
      code: record.code,
      description: record.description,
      status: record.status,
      session_id: record.session_id ?? record.session?.id,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteClass(id).unwrap();
      message.success('Class deleted successfully');
      refetch();
    } catch (err) {
      const errorData = err?.data || err;
      if (errorData?.errors) {
        // Handle validation errors
        const errorMessages = Object.values(errorData.errors).flat().join(', ');
        notification.error({
          message: errorData.message || 'Validation failed',
          description: errorMessages,
          duration: 5,
        });
      } else {
        message.error(errorData?.message || 'Failed to delete class');
      }
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        name: values.name,
        code: values.code,
        description: values.description ?? '',
        session_id: values.session_id,
        status: values.status || 'active',
      };

      if (editingClass) {
        await updateClass({ id: editingClass.id, ...payload }).unwrap();
        message.success('Class updated successfully');
      } else {
        await createClass(payload).unwrap();
        message.success('Class created successfully');
      }

      setIsModalVisible(false);
      form.resetFields();
      setEditingClass(null);
      refetch();
    } catch (err) {
      const errorData = err?.data || err;
      
      // Handle validation errors
      if (errorData?.errors) {
        const fieldErrors = [];
        const errorMessages = [];
        
        // Set form field errors
        Object.keys(errorData.errors).forEach((field) => {
          const fieldErrorMessages = errorData.errors[field];
          if (Array.isArray(fieldErrorMessages) && fieldErrorMessages.length > 0) {
            fieldErrors.push({
              name: field,
              errors: fieldErrorMessages,
            });
            errorMessages.push(...fieldErrorMessages);
          }
        });
        
        // Set form field errors
        if (fieldErrors.length > 0) {
          form.setFields(fieldErrors);
        }
        
        // Show notification with all validation errors
        notification.error({
          message: errorData.message || 'Validation failed',
          description: errorMessages.join(', '),
          duration: 5,
        });
      } else {
        // Handle other errors
        message.error(errorData?.message || `Failed to ${editingClass ? 'update' : 'create'} class`);
      }
    }
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingClass(null);
  };

  const openAssignSubjects = (record) => {
    setAssigningClass(record);
    assignForm.resetFields();
    setAssignModalOpen(true);
  };

  const handleAssignModalCancel = () => {
    setAssignModalOpen(false);
    setAssigningClass(null);
    assignForm.resetFields();
  };

  const handleAssignModalOk = async () => {
    try {
      const values = await assignForm.validateFields();
      await assignSubjectsToClass({
        id: assigningClass.id,
        subject_ids: values.subject_ids ?? [],
      }).unwrap();
      message.success('Subjects assigned to class successfully');
      handleAssignModalCancel();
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
        if (fieldErrors.length > 0) assignForm.setFields(fieldErrors);
        notification.error({
          message: errorData.message || 'Validation failed',
          description: errorMessages.join(', '),
          duration: 5,
        });
      } else {
        message.error(errorData?.message || 'Failed to assign subjects');
      }
    }
  };

  const handleTableChange = (newPagination) => {
    setPagination({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    });
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
    },
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      sorter: true,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const color = status === 'active' ? 'green' : 'red';
        return <Tag color={color}>{status?.toUpperCase()}</Tag>;
      },
    },
    {
      title: 'Created By',
      dataIndex: ['created_by', 'name'],
      key: 'created_by',
      render: (text, record) => record.created_by?.name || 'N/A',
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text) => text ? new Date(text).toLocaleDateString() : 'N/A',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="default"
            icon={<LinkOutlined />}
            size="small"
            onClick={() => openAssignSubjects(record)}
          >
            Assign subjects
          </Button>
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEdit(record)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Are you sure you want to delete this class?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ loading: isDeleting }}
          >
            <Button
              type="primary"
              danger
              icon={<DeleteOutlined />}
              size="small"
            >
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const tableData = data?.data || [];
  const paginationConfig = data?.meta
    ? {
        current: data.meta.current_page,
        pageSize: data.meta.per_page,
        total: data.meta.total,
        showSizeChanger: true,
        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} classes`,
      }
    : false;

  return (
    <>
      <FormArea mainTitle="Classes Management">
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <Input.Search
            placeholder="Search classes..."
            allowClear
            value={searchInput}
            onChange={handleListSearchChange}
            style={{ width: 280 }}
            size="small"
            suffix={isLoading ? <Spin size="small" /> : null}
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="small"
          >
            Add New Class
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
            message="Error loading classes"
            description={error?.data?.message || error?.message || 'Unknown error'}
            showIcon
            closable
            style={{ marginTop: 16 }}
          />
        )}
      </FormArea>

      <Modal
        title={editingClass ? 'Edit Class' : 'Add New Class'}
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        confirmLoading={isCreating || isUpdating}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            status: 'active',
          }}
        >
          <Form.Item
            name="name"
            label="Name"
            rules={[
              { required: true, message: 'Please enter class name' },
              { min: 3, message: 'Name must be at least 3 characters' },
            ]}
          >
            <Input placeholder="Enter class name" />
          </Form.Item>

          <Form.Item
            name="code"
            label="Code"
            rules={[
              { required: true, message: 'Please enter class code' },
              { min: 2, message: 'Code must be at least 2 characters' },
            ]}
          >
            <Input placeholder="Enter class code" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: false }]}
          >
            <TextArea
              rows={4}
              placeholder="Enter class description"
            />
          </Form.Item>

          <Form.Item
            name="session_id"
            label="Session"
            rules={[{ required: true, message: 'Please select a session' }]}
          >
            <Select
              placeholder="Select session"
              showSearch
              filterOption={false}
              onSearch={debouncedSetSessionSearch}
              options={sessionOptions}
              notFoundContent={sessionsData === undefined ? 'Loading...' : 'No sessions found'}
              allowClear
            />
          </Form.Item>

          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: 'Please select status' }]}
          >
            <Select placeholder="Select status">
              <Option value="active">Active</Option>
              <Option value="inactive">Inactive</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={assigningClass ? `Assign subjects — ${assigningClass.name}` : 'Assign subjects'}
        open={assignModalOpen}
        onOk={handleAssignModalOk}
        onCancel={handleAssignModalCancel}
        confirmLoading={isAssigningSubjects}
        width={560}
        destroyOnClose
      >
        <Form form={assignForm} layout="vertical">
          <Form.Item
            name="subject_ids"
            label="Subjects"
            extra={
              sessionIdForAssign
                ? 'Only subjects for this class session are listed.'
                : 'Select one or more subjects to attach to this class.'
            }
          >
            <Select
              mode="multiple"
              placeholder="Select subjects"
              options={subjectOptions}
              showSearch
              optionFilterProp="label"
              allowClear
              notFoundContent={subjectsData === undefined ? 'Loading...' : 'No subjects for this session'}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

export default Classes;

