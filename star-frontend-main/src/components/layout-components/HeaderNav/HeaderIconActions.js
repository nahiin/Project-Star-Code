import React, { useState } from 'react';
import { Dropdown, Typography } from 'antd';
import HugeIcon from 'components/util-components/HugeIcon';
import {
  PlusSignIcon,
  Notification01Icon,
  HelpCircleIcon,
  UserMultiple02Icon,
  Upload01Icon,
  HelpSquareIcon,
  Bookmark02Icon,
  CameraVideoIcon,
  CreditCardIcon,
} from '@hugeicons/core-free-icons';

const { Text, Link } = Typography;

const GOLD = '#DE9814';
const APP_VERSION = '2.1.0';

const HELP_ITEMS = [
  {
    key: 'documentation',
    title: 'Documentation',
    subtitle: 'View admin portal guide',
  },
  {
    key: 'contact-support',
    title: 'Contact Support',
    subtitle: 'Get help from our team',
  },
];

const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    title: 'New user registered',
    body: 'Sarah Ahmed just signed up for Premium plan',
    time: '2 minutes ago',
    tone: 'blue',
    IconSvg: UserMultiple02Icon,
  },
  {
    id: 2,
    title: 'Payment received',
    body: '₹2,999 payment for Premium subscription',
    time: '15 minutes ago',
    tone: 'green',
    IconSvg: CreditCardIcon,
  },
  {
    id: 3,
    title: 'Test completed',
    body: '45 students completed Chemistry Mock Test',
    time: '1 hour ago',
    tone: 'gold',
    IconSvg: HelpSquareIcon,
  },
];

const toneBg = {
  blue: '#e6f4ff',
  green: '#f6ffed',
  gold: '#fffbe6',
};

const toneIcon = {
  blue: '#1677ff',
  green: '#52c41a',
  gold: '#d48806',
};

const QUICK_LINKS = [
  { key: 'create-user', label: 'Create User', icon: UserMultiple02Icon },
  { key: 'upload-content', label: 'Upload Content', icon: Upload01Icon },
  { key: 'create-test', label: 'Create Test', icon: HelpSquareIcon },
  { key: 'create-circle', label: 'Create Circle Task', icon: Bookmark02Icon },
  { key: 'schedule-live', label: 'Schedule Live Class', icon: CameraVideoIcon },
];

function iconTriggerStyle(active) {
  return {
    width: 40,
    height: 40,
    borderRadius: 10,
    padding: 0,
    border: 'none',
    cursor: 'pointer',
    display: 'grid',
    placeItems: 'center',
    background: active ? GOLD : 'transparent',
    color: active ? '#fff' : '#434343',
    transition: 'background-color 0.15s ease, color 0.15s ease',
  };
}

export function HeaderIconActions() {
  const [quickOpen, setQuickOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const unreadCount = MOCK_NOTIFICATIONS.length;

  const closeOtherDropdowns = (except) => {
    if (except !== 'quick') setQuickOpen(false);
    if (except !== 'notif') setNotifOpen(false);
    if (except !== 'help') setHelpOpen(false);
  };

  const handleQuickOpen = (open) => {
    setQuickOpen(open);
    if (open) closeOtherDropdowns('quick');
  };

  const handleNotifOpen = (open) => {
    setNotifOpen(open);
    if (open) closeOtherDropdowns('notif');
  };

  const handleHelpOpen = (open) => {
    setHelpOpen(open);
    if (open) closeOtherDropdowns('help');
  };

  const quickPanel = (
    <div
      style={{
        width: 280,
        padding: '10px 0',
        background: '#fff',
        borderRadius: 12,
        border: '1px solid #0000000F',
        boxShadow: '0 6px 16px rgba(0, 0, 0, 0.08)',
      }}
    >
      {QUICK_LINKS.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={(e) => e.preventDefault()}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 16px',
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            fontSize: 14,
            color: '#262626',
            textAlign: 'left',
            fontFamily: 'inherit',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#fafafa';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
        >
          <HugeIcon icon={item.icon} size={20} color="#595959" strokeWidth={1.5} />
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );

  const notificationPanel = (
    <div
      style={{
        width: 380,
        maxWidth: 'calc(100vw - 32px)',
        background: '#fff',
        borderRadius: 12,
        border: '1px solid #0000000F',
        boxShadow: '0 6px 16px rgba(0, 0, 0, 0.08)',
        overflow: 'hidden',
      }}
    >
      <div style={{ padding: '14px 16px 10px' }}>
        <Text strong style={{ display: 'block', fontSize: 16, color: '#262626' }}>
          Notifications
        </Text>
        <Text type="secondary" style={{ fontSize: 13 }}>
          You have {unreadCount} unread notifications
        </Text>
      </div>
      <div style={{ borderTop: '1px solid #f0f0f0' }}>
        {MOCK_NOTIFICATIONS.map((n) => (
          <div
            key={n.id}
            style={{
              display: 'flex',
              gap: 12,
              padding: '12px 16px',
              borderBottom: '1px solid #f5f5f5',
              alignItems: 'flex-start',
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: toneBg[n.tone],
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <HugeIcon icon={n.IconSvg} size={20} color={toneIcon[n.tone]} strokeWidth={1.5} />
            </div>
            <div style={{ minWidth: 0 }}>
              <Text strong style={{ display: 'block', fontSize: 14, color: '#262626' }}>
                {n.title}
              </Text>
              <Text style={{ display: 'block', fontSize: 13, color: '#595959', marginTop: 2 }}>
                {n.body}
              </Text>
              <Text type="secondary" style={{ fontSize: 12, marginTop: 4 }}>
                {n.time}
              </Text>
            </div>
          </div>
        ))}
      </div>
      <div style={{ borderTop: '1px solid #f0f0f0', padding: '12px 16px', textAlign: 'center' }}>
        <Link style={{ color: GOLD, fontWeight: 600 }} onClick={(e) => e.preventDefault()} href="#">
          View All Notifications
        </Link>
      </div>
    </div>
  );

  const helpPanel = (
    <div
      style={{
        width: 320,
        maxWidth: 'calc(100vw - 32px)',
        background: '#fff',
        borderRadius: 12,
        border: '1px solid #0000000F',
        boxShadow: '0 6px 16px rgba(0, 0, 0, 0.08)',
        overflow: 'hidden',
      }}
    >
      <div style={{ padding: '14px 16px 12px' }}>
        <Text strong style={{ display: 'block', fontSize: 16, color: '#262626' }}>
          Help & Support
        </Text>
      </div>
      <div style={{ borderTop: '1px solid #f0f0f0' }}>
        {HELP_ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={(e) => e.preventDefault()}
            style={{
              width: '100%',
              display: 'block',
              padding: '14px 16px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              textAlign: 'left',
              fontFamily: 'inherit',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#fafafa';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <Text strong style={{ display: 'block', fontSize: 14, color: '#262626' }}>
              {item.title}
            </Text>
            <Text type="secondary" style={{ display: 'block', fontSize: 13, marginTop: 4 }}>
              {item.subtitle}
            </Text>
          </button>
        ))}
      </div>
      <div
        style={{
          borderTop: '1px solid #f0f0f0',
          padding: '12px 16px',
          textAlign: 'center',
        }}
      >
        <Text type="secondary" style={{ fontSize: 13 }}>
          Version {APP_VERSION}
        </Text>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <Dropdown
        trigger={['click']}
        open={quickOpen}
        onOpenChange={handleQuickOpen}
        dropdownRender={() => quickPanel}
        placement="bottomRight"
      >
        <button
          type="button"
          aria-label="Quick actions"
          aria-expanded={quickOpen}
          style={iconTriggerStyle(quickOpen)}
          onMouseEnter={(e) => {
            if (!quickOpen) e.currentTarget.style.background = 'rgba(0, 0, 0, 0.06)';
          }}
          onMouseLeave={(e) => {
            if (!quickOpen) e.currentTarget.style.background = 'transparent';
          }}
        >
          <HugeIcon icon={PlusSignIcon} size={22} color="currentColor" strokeWidth={2} />
        </button>
      </Dropdown>

      <Dropdown
        trigger={['click']}
        open={notifOpen}
        onOpenChange={handleNotifOpen}
        dropdownRender={() => notificationPanel}
        placement="bottomRight"
      >
        <button
          type="button"
          aria-label="Notifications"
          aria-expanded={notifOpen}
          style={{ ...iconTriggerStyle(notifOpen), position: 'relative' }}
          onMouseEnter={(e) => {
            if (!notifOpen) e.currentTarget.style.background = 'rgba(0, 0, 0, 0.06)';
          }}
          onMouseLeave={(e) => {
            if (!notifOpen) e.currentTarget.style.background = 'transparent';
          }}
        >
          <HugeIcon icon={Notification01Icon} size={22} color="currentColor" strokeWidth={1.5} />
          {unreadCount > 0 ? (
            <span
              aria-hidden
              style={{
                position: 'absolute',
                top: 7,
                right: 7,
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: GOLD,
                border: '2px solid #fff',
                boxSizing: 'content-box',
                pointerEvents: 'none',
              }}
            />
          ) : null}
        </button>
      </Dropdown>

      <Dropdown
        trigger={['click']}
        open={helpOpen}
        onOpenChange={handleHelpOpen}
        dropdownRender={() => helpPanel}
        placement="bottomRight"
      >
        <button
          type="button"
          aria-label="Help and support"
          aria-expanded={helpOpen}
          title="Help & Support"
          style={iconTriggerStyle(helpOpen)}
          onMouseEnter={(e) => {
            if (!helpOpen) e.currentTarget.style.background = 'rgba(0, 0, 0, 0.06)';
          }}
          onMouseLeave={(e) => {
            if (!helpOpen) e.currentTarget.style.background = 'transparent';
          }}
        >
          <HugeIcon icon={HelpCircleIcon} size={22} color="currentColor" strokeWidth={1.5} />
        </button>
      </Dropdown>
    </div>
  );
}
