import React, { useMemo } from 'react';
import {
  Button,
  Checkbox,
  Col,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Spin,
  message,
  notification,
} from 'antd';
import { useCreateUserMutation } from 'store/api/usersApi';
import { useGetRolePageAssociationsQuery } from 'store/api/permissionsApi';
import { useGetSubscriptionPlansQuery } from 'store/api/subscriptionsApi';
import './create-user-modal.css';

function requiredLabel(text) {
  return (
    <span>
      {text} <span className="create-user-modal__required">*</span>
    </span>
  );
}

function generateTempPassword() {
  return `Tmp${Math.random().toString(36).slice(2, 10)}!9`;
}

const initialValues = {
  send_welcome_email: true,
  set_temporary_password: true,
};

export function CreateUserModal({ open, onClose, onSuccess }) {
  const [form] = Form.useForm();
  const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
  const { data: rolesPermsData, isFetching: rolesPermsLoading } = useGetRolePageAssociationsQuery();
  const { data: plansData, isFetching: plansLoading } = useGetSubscriptionPlansQuery();

  const roleOptions = useMemo(() => {
    const roles = rolesPermsData?.roles ?? rolesPermsData?.data?.roles;
    if (!Array.isArray(roles)) return [];
    return roles.map((r) => ({
      value: r.id,
      label: r.name || r.title || `Role #${r.id}`,
    }));
  }, [rolesPermsData]);

  const planOptions = useMemo(() => {
    const plans = Array.isArray(plansData) ? plansData : [];
    return plans.map((p) => ({
      value: p.id,
      label: p.name || p.title || `Plan #${p.id}`,
    }));
  }, [plansData]);

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const name = `${values.first_name} ${values.last_name}`.trim();
      const body = {
        name,
        email: values.email,
        role_id: Number(values.role_id),
        password: generateTempPassword(),
        status: 'active',
        assign_subscription: Boolean(values.subscription_plan_id),
      };
      if (values.phone?.trim()) body.phone = values.phone.trim();

      await createUser(body).unwrap();
      message.success('User created successfully');
      form.resetFields();
      onClose();
      onSuccess?.();
    } catch (err) {
      const errorData = err?.data || err;
      if (errorData?.errors) {
        const fieldErrors = [];
        const errorMessages = [];
        Object.keys(errorData.errors).forEach((field) => {
          const fieldErrorMessages = errorData.errors[field];
          if (Array.isArray(fieldErrorMessages) && fieldErrorMessages.length > 0) {
            const formField = field === 'name' ? 'first_name' : field;
            fieldErrors.push({ name: formField, errors: fieldErrorMessages });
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
        message.error(errorData?.message || 'Failed to create user');
      }
    }
  };

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      footer={null}
      width={720}
      centered
      destroyOnClose
      className="create-user-modal-wrap ud-modal-wrap"
      styles={{
        content: { padding: 0, borderRadius: 16, overflow: 'hidden', background: '#ffffff' },
        body: { padding: 0, background: '#ffffff' },
      }}
      afterClose={() => form.resetFields()}
    >
      <div className="create-user-modal">
        <div className="create-user-modal__header">
          <h4 className="ud-modal__title">Create New User</h4>
          <span className="ud-modal__subtitle">Add a new user to the platform</span>
        </div>
        <div className="ud-modal__rule" role="separator" aria-hidden="true" />

        <div className="create-user-modal__body">
          <Form
            form={form}
            layout="vertical"
            requiredMark={false}
            initialValues={initialValues}
            className="create-user-modal__form"
          >
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="first_name"
                  label={requiredLabel('First Name')}
                  rules={[
                    { required: true, message: 'Please enter first name' },
                    { min: 2, message: 'At least 2 characters' },
                  ]}
                >
                  <Input placeholder="Write your first name" autoComplete="off" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="last_name"
                  label={requiredLabel('Last Name')}
                  rules={[
                    { required: true, message: 'Please enter last name' },
                    { min: 2, message: 'At least 2 characters' },
                  ]}
                >
                  <Input placeholder="Write your last name" autoComplete="off" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="email"
                  label={requiredLabel('Email Address')}
                  rules={[
                    { required: true, message: 'Please enter email' },
                    { type: 'email', message: 'Enter a valid email' },
                  ]}
                >
                  <Input placeholder="Write your email" autoComplete="off" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item name="phone" label="Phone Number">
                  <Input placeholder="Write your phone number" autoComplete="off" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="role_id"
                  label={requiredLabel('Role')}
                  rules={[{ required: true, message: 'Please select a role' }]}
                >
                  <Select
                    placeholder="Select role"
                    options={roleOptions}
                    loading={rolesPermsLoading}
                    notFoundContent={
                      rolesPermsLoading ? <Spin size="small" /> : 'No roles available'
                    }
                    showSearch
                    optionFilterProp="label"
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item name="subscription_plan_id" label="Subscription Plan">
                  <Select
                    placeholder="Select plan"
                    allowClear
                    options={planOptions}
                    loading={plansLoading}
                    notFoundContent={
                      plansLoading ? <Spin size="small" /> : 'No plans available'
                    }
                    showSearch
                    optionFilterProp="label"
                  />
                </Form.Item>
              </Col>
            </Row>

            <div className="create-user-modal__options">
              <Form.Item name="send_welcome_email" valuePropName="checked" noStyle>
                <Checkbox>Send welcome email to user</Checkbox>
              </Form.Item>
              <Form.Item name="set_temporary_password" valuePropName="checked" noStyle>
                <Checkbox style={{ marginTop: 12 }}>Set temporary password</Checkbox>
              </Form.Item>
            </div>
          </Form>
        </div>

        <div className="create-user-modal__footer">
          <Button className="create-user-modal__cancel" onClick={handleCancel} disabled={isCreating}>
            Cancel
          </Button>
          <Button
            type="primary"
            className="create-user-modal__submit"
            loading={isCreating}
            onClick={handleSubmit}
          >
            Create User
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default CreateUserModal;
