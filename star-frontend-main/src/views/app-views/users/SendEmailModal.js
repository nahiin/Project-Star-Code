import React from 'react';
import { Button, Form, Input, Modal, message, notification } from 'antd';
import { useSendUserEmailMutation } from 'store/api/usersApi';
import './send-email-modal.css';

const { TextArea } = Input;

function requiredLabel(text) {
  return (
    <span>
      {text} <span className="create-user-modal__required">*</span>
    </span>
  );
}

export function SendEmailModal({ open, onClose, userId, onSuccess }) {
  const [form] = Form.useForm();
  const [sendEmail, { isLoading: isSending }] = useSendUserEmailMutation();

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  const handleSubmit = async () => {
    if (!userId) {
      message.error('User not found');
      return;
    }
    try {
      const values = await form.validateFields();
      await sendEmail({
        id: userId,
        subject: values.subject.trim(),
        message: values.message.trim(),
      }).unwrap();
      message.success('Email sent successfully');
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
        message.error(errorData?.message || 'Failed to send email');
      }
    }
  };

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      footer={null}
      width={560}
      centered
      destroyOnClose
      className="send-email-modal-wrap create-user-modal-wrap ud-modal-wrap"
      styles={{
        content: { padding: 0, borderRadius: 16, overflow: 'hidden', background: '#ffffff' },
        body: { padding: 0, background: '#ffffff' },
      }}
      afterClose={() => form.resetFields()}
    >
      <div className="create-user-modal">
        <div className="create-user-modal__header">
          <h4 className="ud-modal__title">Send Email</h4>
          <span className="ud-modal__subtitle">Send an email to the user</span>
        </div>
        <div className="ud-modal__rule" role="separator" aria-hidden="true" />

        <div className="create-user-modal__body">
          <Form
            form={form}
            layout="vertical"
            requiredMark={false}
            className="create-user-modal__form send-email-modal__form"
          >
            <Form.Item
              name="subject"
              label={requiredLabel('Subject')}
              rules={[{ required: true, message: 'Please enter a subject' }]}
            >
              <Input placeholder="Enter email subject" autoComplete="off" />
            </Form.Item>

            <Form.Item
              name="message"
              label={requiredLabel('Message')}
              rules={[{ required: true, message: 'Please enter a message' }]}
            >
              <TextArea placeholder="Write your message" rows={6} />
            </Form.Item>
          </Form>
        </div>

        <div className="create-user-modal__footer">
          <Button
            className="create-user-modal__cancel edit-user-modal__cancel"
            onClick={handleCancel}
            disabled={isSending}
          >
            Cancel
          </Button>
          <Button
            type="primary"
            className="create-user-modal__submit"
            loading={isSending}
            onClick={handleSubmit}
            disabled={!userId}
          >
            Send Email
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default SendEmailModal;
