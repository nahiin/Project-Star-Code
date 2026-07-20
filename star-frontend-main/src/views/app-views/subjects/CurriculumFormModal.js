import React from 'react';
import { Modal, Button } from 'antd';
import { CloseOutlined } from '@ant-design/icons';

export default function CurriculumFormModal({
  open,
  title,
  subtitle,
  onCancel,
  onConfirm,
  confirmLabel = 'Save',
  confirmDanger = false,
  confirmLoading = false,
  width = 480,
  children,
  footer,
}) {
  const defaultFooter = (
    <div className="cm-form-modal__footer">
      <Button type="default" className="cm-form-modal__cancel" onClick={onCancel}>
        Cancel
      </Button>
      <Button
        type="primary"
        className={confirmDanger ? 'cm-form-modal__confirm--danger' : 'cm-form-modal__confirm'}
        loading={confirmLoading}
        onClick={onConfirm}
      >
        {confirmLabel}
      </Button>
    </div>
  );

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      footer={footer === undefined ? defaultFooter : footer}
      centered
      width={width}
      destroyOnClose
      closable={false}
      maskClosable
      className="cm-form-modal"
    >
      <div className="cm-form-modal__header">
        <div>
          <h3 className="cm-form-modal__title">{title}</h3>
          {subtitle ? <p className="cm-form-modal__subtitle">{subtitle}</p> : null}
        </div>
        <button type="button" className="cm-form-modal__close" onClick={onCancel} aria-label="Close">
          <CloseOutlined />
        </button>
      </div>
      <div className="cm-form-modal__body">{children}</div>
    </Modal>
  );
}
