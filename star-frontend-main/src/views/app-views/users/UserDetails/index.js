import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { useGetUserByIdQuery } from 'store/api/usersApi';
import { getUserRoleLabels } from 'utils/authUser';
import {
  Avatar,
  Breadcrumb,
  Button,
  Card,
  Col,
  Row,
  Space,
  Typography,
} from 'antd';
import Can from 'components/util-components/Can';
import {
  ArrowLeftOutlined,
  DeleteOutlined,
  EditOutlined,
  FilterOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  StopOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import SubscriptionHistoryModal from './SubscriptionHistoryModal';
import ActivityLogModal from './ActivityLogModal';
import EditUserModal from '../EditUserModal';
import UserActionConfirmModal from '../UserActionConfirmModal';
import SendEmailModal from '../SendEmailModal';

const { Title, Text, Link } = Typography;

/** Tinted outline gold — border/text + light cream fill (reference) */
const outlineGold = '#D4A017';
const outlineGoldTint = '#FFFBEB';
/** Tinted outline red — border/text + light pink fill (reference) */
const outlineRed = '#D32F2F';
const outlineRedTint = '#FEF2F2';

const border = '#E8E8E8';
const textPrimary = '#1A1A1A';
const textSecondary = '#888888';
/** Vibrant emerald for status badges (Premium, Paid, Active, Verified) */
const greenBadge = '#22C55E';
const avatarPeach = '#FFDAB9';
const cardRadius = 14;

const btnTintGold = {
  border: `1px solid ${outlineGold}`,
  color: outlineGold,
  backgroundColor: outlineGoldTint,
  borderRadius: 10,
  height: 40,
  fontWeight: 500,
};
const btnTintRed = {
  border: `1px solid ${outlineRed}`,
  color: outlineRed,
  backgroundColor: outlineRedTint,
  borderRadius: 10,
  height: 40,
  fontWeight: 500,
};
const btnTintGoldSm = { ...btnTintGold, height: 36, fontSize: 14 };

const badgeSmall = {
  borderRadius: 6,
  padding: '3px 10px',
  fontSize: 13,
  display: 'inline-block',
  fontWeight: 500,
};

function FieldRow({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <Text style={{ display: 'block', fontSize: 13, color: textSecondary, marginBottom: 4 }}>{label}</Text>
      <div>{children}</div>
    </div>
  );
}

const ACTIVITY_SAMPLE = [
  { id: 1, initials: 'SA', bg: '#d4a574', text: 'Sarah Ahmed uploaded video "Algebra Basics"', time: '2 mins ago' },
  { id: 2, initials: 'AU', bg: '#8ab8e8', text: 'Admin User created new test "Physics Chapter 5 Quiz"', time: '15 mins ago' },
  { id: 3, initials: 'JM', bg: '#7cc6bc', text: 'John Mentor scheduled live class for tomorrow', time: '1 hour ago' },
  { id: 4, initials: 'S', bg: '#c9c9c9', text: '45 students completed "Chemistry Mock Test"', time: '2 hours ago' },
];

const FILTERS = ['All', 'Uploads', 'Tests', 'Users', 'System'];

function formatUserId(id) {
  if (id == null || id === '') return '—';
  return `U-${String(id).padStart(5, '0')}`;
}

function getInitials(name) {
  if (!name) return 'U';
  const parts = String(name).trim().split(/\s+/);
  return parts
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function UserDetails() {
  const { userId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState('All');
  const [subscriptionHistoryOpen, setSubscriptionHistoryOpen] = useState(false);
  const [activityLogOpen, setActivityLogOpen] = useState(false);
  const [editUserOpen, setEditUserOpen] = useState(false);
  const [sendEmailOpen, setSendEmailOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const { data: userFromApi, refetch: refetchUser } = useGetUserByIdQuery(userId, {
    skip: !userId,
  });

  const user = useMemo(() => {
    if (userFromApi) return userFromApi;
    const fromState = location.state?.user;
    if (fromState && String(fromState.id) === String(userId)) return fromState;
    return null;
  }, [userFromApi, location.state, userId]);

  const activeSubscription = useMemo(() => {
    const subs = user?.subscriptions;
    if (!Array.isArray(subs) || !subs.length) return null;
    return (
      subs.find((s) => String(s?.status || '').toLowerCase() === 'active') ?? subs[0]
    );
  }, [user]);

  const latestPaidInvoice = useMemo(() => {
    const invoices = activeSubscription?.invoices;
    if (!Array.isArray(invoices) || !invoices.length) return null;
    const paid = invoices.find((inv) => String(inv.status).toLowerCase() === 'paid');
    return paid ?? invoices[0];
  }, [activeSubscription]);

  const displayName = user?.name || 'User';
  const displayEmail = user?.email || '—';
  const displayInitials = getInitials(user?.name);
  const displayUserId = formatUserId(user?.id ?? userId);
  const roleLabels = getUserRoleLabels(user);
  const registeredDate = user?.created_at
    ? dayjs(user.created_at).format('MMM D, YYYY')
    : '—';
  const emailVerified = Boolean(user?.email_verified_at);
  const roleBadge = roleLabels[0] || '—';
  const statusLabel =
    user?.status ??
    (user?.email_verified_at ? 'Active' : 'Inactive');

  const planName = activeSubscription?.plan?.name ?? 'Free';
  const planStart = activeSubscription?.started_at
    ? dayjs(activeSubscription.started_at).format('MMM D, YYYY')
    : '—';
  const planEnd = activeSubscription?.ends_at
    ? dayjs(activeSubscription.ends_at).format('MMM D, YYYY')
    : '—';
  const paymentStatus = latestPaidInvoice?.status
    ? String(latestPaidInvoice.status).replace(/\b\w/g, (c) => c.toUpperCase())
    : activeSubscription ? '—' : 'N/A';

  return (
    <div style={{ padding: 0, minHeight: '100%', width: '100%', boxSizing: 'border-box' }}>
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={[
          {
            title: (
              <a href={`${APP_PREFIX_PATH}/users`} onClick={(e) => { e.preventDefault(); navigate(`${APP_PREFIX_PATH}/users`); }}>
                User Management
              </a>
            ),
          },
          { title: displayName },
        ]}
      />

      <Row justify="space-between" align="middle" gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col flex="auto">
          <Space align="start">
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate(-1)}
              style={{ color: textPrimary }}
              aria-label="Back"
            />
            <div>
              <Title level={3} style={{ margin: 0, color: textPrimary }}>
                User Details
              </Title>
              <Text style={{ color: textSecondary }}>View and manage user information</Text>
            </div>
          </Space>
        </Col>
        <Col>
          <Space wrap>
            <Button
              icon={<LockOutlined />}
              style={btnTintGold}
              onClick={() => setConfirmAction('resetPassword')}
            >
              Reset Password
            </Button>
            <Button
              icon={<UserOutlined />}
              style={btnTintGold}
              onClick={() => setConfirmAction('impersonate')}
            >
              Impersonate User
            </Button>
            <Button
              icon={<MailOutlined />}
              style={btnTintGold}
              onClick={() => setSendEmailOpen(true)}
            >
              Send Email
            </Button>
          </Space>
        </Col>
      </Row>

      {/* ~30% profile / ~70% detail — full width of content area */}
      <Row gutter={[20, 20]} align="top" style={{ width: '100%', margin: 0 }}>
        <Col xs={24} lg={7} style={{ minWidth: 0 }}>
          <Card
            bordered
            style={{ borderRadius: cardRadius, borderColor: border, height: '100%' }}
            bodyStyle={{ padding: 24 }}
          >
            <Text strong style={{ display: 'block', marginBottom: 16, color: textPrimary }}>
              Profile Section
            </Text>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <Avatar
                size={96}
                style={{
                  backgroundColor: avatarPeach,
                  color: outlineGold,
                  fontSize: 28,
                  fontWeight: 600,
                }}
              >
                {displayInitials}
              </Avatar>
              <Title level={4} style={{ marginTop: 16, marginBottom: 8, fontSize: 22, fontWeight: 600, color: textPrimary }}>
                {displayName}
              </Title>
              <Space direction="vertical" size={8} style={{ width: '100%' }}>
                <Space>
                  <MailOutlined style={{ color: textSecondary }} />
                  <Text style={{ color: textPrimary }}>{displayEmail}</Text>
                </Space>
                <Space>
                  <PhoneOutlined style={{ color: textSecondary }} />
                  <Text style={{ color: textPrimary }}>+91 98765 43210</Text>
                </Space>
              </Space>
              <div style={{ marginTop: 16, display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                <span
                  style={{
                    ...badgeSmall,
                    border: '1px solid #CCCCCC',
                    color: '#555555',
                    background: '#FFFFFF',
                  }}
                >
                  {roleBadge}
                </span>
                <span
                  style={{
                    ...badgeSmall,
                    backgroundColor:
                      String(statusLabel).toLowerCase() === 'active' ? greenBadge : '#F59E0B',
                    color: '#FFFFFF',
                  }}
                >
                  {statusLabel}
                </span>
              </div>
            </div>

            <div
              style={{
                border: `1px solid ${border}`,
                borderRadius: 8,
                padding: 16,
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 8,
                textAlign: 'center',
                marginBottom: 16,
              }}
            >
              {[
                { value: '245', label: 'Logins' },
                { value: '12', label: 'Courses' },
                { value: '45', label: 'Tests' },
              ].map((s) => (
                <div key={s.label}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: textPrimary }}>{s.value}</div>
                  <div style={{ fontSize: 13, color: textSecondary }}>{s.label}</div>
                </div>
              ))}
            </div>

            <Can resource="user" action="update">
              <Button
                type="primary"
                block
                icon={<EditOutlined />}
                style={{
                  background: outlineGold,
                  borderColor: outlineGold,
                  borderRadius: 10,
                  marginBottom: 10,
                  height: 40,
                  fontWeight: 600,
                }}
                onClick={() => setEditUserOpen(true)}
              >
                Edit Profile
              </Button>
            </Can>
            <Row gutter={[10, 10]}>
              <Col xs={12} lg={24}>
                <Can resource="user" action="update">
                  <Button
                    block
                    icon={<StopOutlined />}
                    style={btnTintGold}
                    onClick={() => setConfirmAction('suspend')}
                  >
                    Suspend User
                  </Button>
                </Can>
              </Col>
              <Col xs={12} lg={24}>
                <Can resource="user" action="delete">
                  <Button
                    block
                    icon={<DeleteOutlined />}
                    style={btnTintRed}
                    onClick={() => setConfirmAction('delete')}
                  >
                    Delete User
                  </Button>
                </Can>
              </Col>
            </Row>
          </Card>
        </Col>

        <Col xs={24} lg={17} style={{ minWidth: 0 }}>
          <Space direction="vertical" size={20} style={{ width: '100%' }}>
            {/* Subscription Information */}
            <Card
              bordered
              style={{ borderRadius: cardRadius, borderColor: border, width: '100%' }}
              bodyStyle={{ padding: 24 }}
            >
              <Title level={5} style={{ marginTop: 0, marginBottom: 20, color: textPrimary }}>
                Subscription Information
              </Title>
              <Row gutter={[24, 0]}>
                <Col xs={24} md={12}>
                  <FieldRow label="Current plan status">
                    <span style={{ ...badgeSmall, backgroundColor: greenBadge, color: '#FFFFFF' }}>
                      {planName}
                    </span>
                  </FieldRow>
                  <FieldRow label="Plan start date">
                    <Text strong style={{ fontSize: 14, color: textPrimary }}>
                      {planStart}
                    </Text>
                  </FieldRow>
                  <FieldRow label="Plan end date / renewal date">
                    <Text strong style={{ fontSize: 14, color: textPrimary }}>
                      {planEnd}
                    </Text>
                  </FieldRow>
                </Col>
                <Col xs={24} md={12}>
                  <FieldRow label="Payment status">
                    <span style={{ ...badgeSmall, backgroundColor: greenBadge, color: '#FFFFFF' }}>
                      {paymentStatus}
                    </span>
                  </FieldRow>
                  <FieldRow label="">
                    <Space wrap>
                      <Button style={btnTintGoldSm} onClick={() => {}}>
                        Upgrade
                      </Button>
                      <Button style={btnTintGoldSm} onClick={() => {}}>
                        Downgrade
                      </Button>
                    </Space>
                  </FieldRow>
                  <div style={{ marginTop: 8 }}>
                    <Link
                      style={{ color: outlineGold, fontWeight: 600 }}
                      onClick={(e) => {
                        e.preventDefault();
                        setSubscriptionHistoryOpen(true);
                      }}
                    >
                      View subscription history →
                    </Link>
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Account Details */}
            <Card
              bordered
              style={{ borderRadius: cardRadius, borderColor: border, width: '100%' }}
              bodyStyle={{ padding: 24 }}
            >
              <Title level={5} style={{ marginTop: 0, marginBottom: 20, color: textPrimary }}>
                Account Details
              </Title>
              <Row gutter={[24, 0]}>
                <Col xs={24} md={12}>
                  <FieldRow label="User ID">
                    <Text strong style={{ fontSize: 14, color: textPrimary }}>
                      {displayUserId}
                    </Text>
                  </FieldRow>
                  <FieldRow label="Registration date">
                    <Text strong style={{ fontSize: 14, color: textPrimary }}>
                      {registeredDate}
                    </Text>
                  </FieldRow>
                  <FieldRow label="Last login date/time">
                    <Text strong style={{ fontSize: 14, color: textPrimary }}>
                      30 Mins ago
                    </Text>
                  </FieldRow>
                </Col>
                <Col xs={24} md={12}>
                  <FieldRow label="Account creation method">
                    <Text strong style={{ fontSize: 14, color: textPrimary }}>
                      Email
                    </Text>
                  </FieldRow>
                  <FieldRow label="Email verified status">
                    {emailVerified ? (
                      <span style={{ ...badgeSmall, backgroundColor: greenBadge, color: '#FFFFFF' }}>Verified</span>
                    ) : (
                      <span
                        style={{
                          ...badgeSmall,
                          backgroundColor: '#FFFFFF',
                          color: '#555555',
                          border: '1px solid #CCCCCC',
                        }}
                      >
                        Not verified
                      </span>
                    )}
                  </FieldRow>
                  <FieldRow label="MFA enabled status">
                    <span
                      style={{
                        ...badgeSmall,
                        backgroundColor: '#FFFFFF',
                        color: '#555555',
                        border: '1px solid #CCCCCC',
                      }}
                    >
                      Disabled
                    </span>
                  </FieldRow>
                </Col>
              </Row>
            </Card>

            {/* Recent Activity */}
            <Card
              bordered
              style={{ borderRadius: cardRadius, borderColor: border, width: '100%' }}
              bodyStyle={{ padding: 24 }}
            >
              <Row justify="space-between" align="top" style={{ marginBottom: 8 }}>
                <Col>
                  <Title level={5} style={{ margin: 0, color: textPrimary }}>
                    Recent Activity
                  </Title>
                  <Text style={{ color: textSecondary, fontSize: 13 }}>
                    Timeline showing last 10-15 actions on the platform
                  </Text>
                </Col>
                <Col>
                  <Link
                    style={{ color: outlineGold, fontWeight: 600 }}
                    onClick={(e) => {
                      e.preventDefault();
                      setActivityLogOpen(true);
                    }}
                  >
                    View All
                  </Link>
                </Col>
              </Row>

              <div style={{ marginTop: 14, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Text style={{ color: textPrimary }}>
                  <FilterOutlined /> Filter by:
                </Text>
                {FILTERS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setActiveFilter(f)}
                    style={{
                      fontSize: 13,
                      padding: '4px 14px',
                      borderRadius: 20,
                      border: 'none',
                      cursor: 'pointer',
                      fontWeight: 600,
                      background: f === activeFilter ? outlineGoldTint : '#f3f6f9',
                      color: f === activeFilter ? outlineGold : '#586471',
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <div>
                {ACTIVITY_SAMPLE.map((item, index) => (
                  <Row
                    key={item.id}
                    align="middle"
                    gutter={[10, 0]}
                    style={{
                      padding: '10px 2px',
                      borderTop: index === 0 ? `1px solid ${border}` : 'none',
                      borderBottom: `1px solid #f6f6f6`,
                    }}
                  >
                    <Col>
                      <Avatar
                        size={36}
                        style={{
                          background: item.bg,
                          color: '#fff',
                          fontWeight: 600,
                          fontSize: 13,
                        }}
                      >
                        {item.initials}
                      </Avatar>
                    </Col>
                    <Col flex="auto">
                      <Text style={{ display: 'block', color: textPrimary, fontWeight: 600 }}>{item.text}</Text>
                      <Text style={{ color: textSecondary, fontSize: 13 }}>{item.time}</Text>
                    </Col>
                  </Row>
                ))}
              </div>

              <Link
                className="user-details-activity-log-link"
                style={{ color: outlineGold }}
                onClick={(e) => {
                  e.preventDefault();
                  setActivityLogOpen(true);
                }}
              >
                View full activity log →
              </Link>
            </Card>
          </Space>
        </Col>
      </Row>

      <SubscriptionHistoryModal
        open={subscriptionHistoryOpen}
        onClose={() => setSubscriptionHistoryOpen(false)}
        user={user}
      />

      <ActivityLogModal
        open={activityLogOpen}
        onClose={() => setActivityLogOpen(false)}
        user={user}
        summary={{ totalLogins: 245, coursesAccessed: 12, testsTaken: 45 }}
      />

      <EditUserModal
        open={editUserOpen}
        onClose={() => setEditUserOpen(false)}
        user={user}
        onSuccess={refetchUser}
      />

      <SendEmailModal
        open={sendEmailOpen}
        onClose={() => setSendEmailOpen(false)}
        userId={user?.id}
      />

      <UserActionConfirmModal
        open={Boolean(confirmAction)}
        variant={confirmAction}
        userId={user?.id}
        userName={displayName}
        onClose={() => setConfirmAction(null)}
        onSuccess={(action) => {
          refetchUser();
          if (action === 'delete') {
            navigate(`${APP_PREFIX_PATH}/users`);
          }
        }}
      />
    </div>
  );
}

export default UserDetails;
