import React, { useEffect, useMemo } from 'react';
import {
  Button,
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
import { useUpdateUserMutation } from 'store/api/usersApi';
import { useGetRolePageAssociationsQuery } from 'store/api/permissionsApi';
import { useGetSubscriptionPlansQuery } from 'store/api/subscriptionsApi';
import './edit-user-modal.css';

function requiredLabel(text) {
  return (
    <span>
      {text} <span className="create-user-modal__required">*</span>
    </span>
  );
}

function splitName(name) {
  if (!name) return { first_name: '', last_name: '' };
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return { first_name: parts[0], last_name: '' };
  return { first_name: parts[0], last_name: parts.slice(1).join(' ') };
}

function getUserRoleId(user) {
  if (!user) return undefined;
  if (user.role_id != null) return user.role_id;
  const roles = user.roles;
  if (!Array.isArray(roles) || roles.length === 0) return undefined;
  const first = roles[0];
  if (typeof first === 'object' && first?.id != null) return first.id;
  return undefined;
}

function getUserPlanId(user) {
  if (!user) return undefined;
  const subs = user.subscriptions;
  if (Array.isArray(subs) && subs.length) {
    const active =
      subs.find((s) => String(s?.status || '').toLowerCase() === 'active') ?? subs[0];
    if (active?.subscription_plan_id != null) return active.subscription_plan_id;
    if (active?.plan?.id != null) return active.plan.id;
  }
  if (user.subscription_plan_id != null) return user.subscription_plan_id;
  if (user.subscription?.id != null) return user.subscription.id;
  if (user.subscription_plan?.id != null) return user.subscription_plan.id;
  return undefined;
}

export function EditUserModal({ open, onClose, user, onSuccess }) {
  const [form] = Form.useForm();
  const [updateUser, { isLoading: isSaving }] = useUpdateUserMutation();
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

  useEffect(() => {
    if (!open || !user) return;
    const { first_name, last_name } = splitName(user.name);
    form.setFieldsValue({
      first_name,
      last_name,
      email: user.email ?? '',
      phone: user.phone ?? '',
      role_id: getUserRoleId(user),
      subscription_plan_id: getUserPlanId(user),
    });
  }, [open, user, form]);

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  const handleSubmit = async () => {
    if (!user?.id) {
      message.error('User not found');
      return;
    }
    try {
      const values = await form.validateFields();
      const name = `${values.first_name} ${values.last_name}`.trim();
      const body = {
        name,
        email: values.email,
        role_id: Number(values.role_id),
        status: user.status ?? 'active',
      };
      if (values.phone?.trim()) body.phone = values.phone.trim();

      await updateUser({ id: user.id, ...body }).unwrap();
      message.success('User updated successfully');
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
        message.error(errorData?.message || 'Failed to update user');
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
      className="edit-user-modal-wrap create-user-modal-wrap ud-modal-wrap"
      styles={{
        content: { padding: 0, borderRadius: 16, overflow: 'hidden', background: '#ffffff' },
        body: { padding: 0, background: '#ffffff' },
      }}
      afterClose={() => form.resetFields()}
    >
      <div className="create-user-modal">
        <div className="create-user-modal__header">
          <h4 className="ud-modal__title">Edit User</h4>
          <span className="ud-modal__subtitle">Update user information</span>
        </div>
        <div className="ud-modal__rule" role="separator" aria-hidden="true" />

        <div className="create-user-modal__body">
          <Form
            form={form}
            layout="vertical"
            requiredMark={false}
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
          </Form>
        </div>

        <div className="create-user-modal__footer">
          <Button
            className="create-user-modal__cancel edit-user-modal__cancel"
            onClick={handleCancel}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            type="primary"
            className="create-user-modal__submit"
            loading={isSaving}
            onClick={handleSubmit}
            disabled={!user?.id}
          >
            Save Changes
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default EditUserModal;
