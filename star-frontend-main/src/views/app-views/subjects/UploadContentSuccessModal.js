import React from 'react';
import { Modal, Button } from 'antd';
import { CheckCircleFilled } from '@ant-design/icons';

export default function UploadContentSuccessModal({ open, message, onDone }) {
  return (
    <Modal
      open={open}
      centered
      footer={null}
      closable={false}
      maskClosable={false}
      className="uc-success-modal"
      width={520}
      destroyOnClose
    >
      <div className="uc-success-modal__content">
        <div className="uc-success-modal__header">
          <CheckCircleFilled className="uc-success-modal__icon" aria-hidden />
          <h3 className="uc-success-modal__title">Content Uploaded</h3>
        </div>
        <p className="uc-success-modal__message">{message}</p>
        <div className="uc-success-modal__footer">
          <Button type="primary" htmlType="button" className="uc-success-modal__done" onClick={onDone}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
