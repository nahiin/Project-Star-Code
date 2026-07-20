import React, { useMemo } from 'react';
import { Button, Modal, message } from 'antd';
import {
  useDeleteUserMutation,
  useImpersonateUserMutation,
  useResetUserPasswordMutation,
  useSuspendUserMutation,
} from 'store/api/usersApi';
import './user-action-confirm-modal.css';

const VARIANT_CONFIG = {
  suspend: {
    title: 'Suspend User',
    getMessage: (name) => `Are you sure you want to suspend ${name}?`,
    confirmText: 'Suspend',
    confirmClass: 'user-action-confirm-modal__confirm--gold',
    successMessage: 'User suspended successfully',
    errorMessage: 'Failed to suspend user',
  },
  delete: {
    title: 'Delete User',
    getMessage: (name) =>
      `Are you sure you want to delete ${name}? This action cannot be undone.`,
    confirmText: 'Delete',
    confirmClass: 'user-action-confirm-modal__confirm--danger',
    successMessage: 'User deleted successfully',
    errorMessage: 'Failed to delete user',
  },
  resetPassword: {
    title: 'Reset Password',
    getMessage: (name) => `Are you sure you want to reset the password for ${name}?`,
    confirmText: 'Reset Password',
    confirmClass: 'user-action-confirm-modal__confirm--gold',
    successMessage: 'Password reset successfully',
    errorMessage: 'Failed to reset password',
  },
  impersonate: {
    title: 'Impersonate User',
    getMessage: (name) => `Are you sure you want to impersonate ${name}?`,
    confirmText: 'Impersonate',
    confirmClass: 'user-action-confirm-modal__confirm--gold',
    successMessage: 'Now impersonating user',
    errorMessage: 'Failed to impersonate user',
  },
};

export function UserActionConfirmModal({
  open,
  variant,
  userId,
  userName = 'this user',
  onClose,
  onSuccess,
}) {
  const [suspendUser, { isLoading: isSuspending }] = useSuspendUserMutation();
  const [resetUserPassword, { isLoading: isResettingPassword }] = useResetUserPasswordMutation();
  const [impersonateUser, { isLoading: isImpersonating }] = useImpersonateUserMutation();
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();

  const config = variant ? VARIANT_CONFIG[variant] : null;
  const loading = isSuspending || isResettingPassword || isImpersonating || isDeleting;
  const displayName = userName?.trim() || 'this user';

  const messageText = useMemo(() => {
    if (!config) return '';
    return config.getMessage(displayName);
  }, [config, displayName]);

  const handleCancel = () => {
    if (loading) return;
    onClose?.();
  };

  const handleConfirm = async () => {
    if (!userId || !variant) {
      message.error('User not found');
      return;
    }
    try {
      if (variant === 'suspend') {
        await suspendUser(userId).unwrap();
        message.success(VARIANT_CONFIG.suspend.successMessage);
      } else if (variant === 'resetPassword') {
        await resetUserPassword(userId).unwrap();
        message.success(VARIANT_CONFIG.resetPassword.successMessage);
      } else if (variant === 'impersonate') {
        const result = await impersonateUser(userId).unwrap();
        message.success(VARIANT_CONFIG.impersonate.successMessage);
        onClose?.();
        onSuccess?.(variant, result);
        return;
      } else if (variant === 'delete') {
        await deleteUser(userId).unwrap();
        message.success(VARIANT_CONFIG.delete.successMessage);
      }
      onClose?.();
      onSuccess?.(variant);
    } catch (err) {
      const errorData = err?.data || err;
      message.error(errorData?.message || config?.errorMessage || 'Action failed');
    }
  };

  if (!config) return null;

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      footer={null}
      width={440}
      centered
      destroyOnClose
      maskClosable={!loading}
      closable={!loading}
      className="user-action-confirm-modal-wrap ud-modal-wrap"
      styles={{
        content: { padding: 0, borderRadius: 16, overflow: 'hidden', background: '#ffffff' },
        body: { padding: 0, background: '#ffffff' },
      }}
    >
      <div className="user-action-confirm-modal">
        <div className="user-action-confirm-modal__header">
          <h4 className="ud-modal__title">{config.title}</h4>
        </div>
        <p className="user-action-confirm-modal__body">{messageText}</p>
        <div className="user-action-confirm-modal__footer">
          <Button
            className="user-action-confirm-modal__cancel"
            onClick={handleCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="primary"
            className={config.confirmClass}
            loading={loading}
            onClick={handleConfirm}
            disabled={!userId}
          >
            {config.confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default UserActionConfirmModal;
