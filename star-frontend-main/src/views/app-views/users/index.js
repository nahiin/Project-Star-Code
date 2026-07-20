import React, { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Avatar,
  Button,
  Card,
  Col,
  ConfigProvider,
  DatePicker,
  Dropdown,
  Input,
  Pagination,
  Row,
  Select,
  Space,
  Table,
  Tabs,
  Typography,
  message,
  Alert,
} from 'antd';
import {
  CalendarOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  FileTextOutlined,
  MoreOutlined,
  PlusOutlined,
  SearchOutlined,
  UserAddOutlined,
  UserDeleteOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import Can from 'components/util-components/Can';
import { normalizeRoleLabel } from 'utils/authUser';
import {
  useGetUsersQuery,
  useBulkToggleUserStatusMutation,
  useToggleUserStatusMutation,
} from 'store/api/usersApi';
import CreateUserModal from './CreateUserModal';
import UserActionConfirmModal from './UserActionConfirmModal';
import './users-management.css';

const { Title, Text } = Typography;

const theme = {
  primary: '#C8920A',
  primaryHover: '#B07F08',
  primaryLight: '#FEF3D7',
  border: '#E8E8E8',
  textPrimary: '#1A1A1A',
  textSecondary: '#888888',
  radius: { card: 12, button: 8, input: 8 },
};

const USER_TABS = [
  { key: 'all', label: 'All Users' },
  { key: 'students', label: 'Students' },
  { key: 'mentors', label: 'Mentors' },
  { key: 'admins', label: 'Admins' },
  { key: 'support', label: 'Support Staff' },
];

const SUBSCRIPTION_OPTIONS = [
  { label: 'All Subscription', value: 'all' },
  { label: 'Free', value: 'free' },
  { label: 'Basic', value: 'basic' },
  { label: 'Premium', value: 'premium' },
];

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Suspended', value: 'suspended' },
];

function getInitials(name) {
  if (!name) return 'U';
  const parts = String(name).trim().split(/\s+/);
  return parts
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function formatUserId(id) {
  return `U-${String(id).padStart(5, '0')}`;
}

function formatRegisteredDate(iso) {
  if (!iso) return '—';
  return dayjs(iso).format('MMM D, YYYY');
}

function getUserRoleSlugs(user) {
  if (!Array.isArray(user?.roles)) return [];
  return user.roles.map((r) => String(r?.name ?? '').toLowerCase()).filter(Boolean);
}

function userMatchesTab(user, tabKey) {
  const slugs = getUserRoleSlugs(user);
  switch (tabKey) {
    case 'students':
      return slugs.includes('student');
    case 'mentors':
      return slugs.includes('teacher') || slugs.includes('mentor');
    case 'admins':
      return slugs.includes('admin');
    case 'support':
      return slugs.includes('support');
    case 'all':
    default:
      return true;
  }
}

function deriveSubscription(user) {
  const subs = user?.subscriptions;
  if (Array.isArray(subs) && subs.length) {
    const active =
      subs.find((s) => String(s?.status || '').toLowerCase() === 'active') ?? subs[0];
    const planName = active?.plan?.name;
    if (planName) return planName;
  }
  if (user?.subscription) {
    const s = String(user.subscription);
    return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  }
  return 'Free';
}

function deriveStatus(user) {
  if (user?.status) {
    const s = String(user.status).toLowerCase();
    if (s === 'suspended') return 'Suspended';
    if (s === 'inactive') return 'Inactive';
    if (s === 'active') return 'Active';
  }
  return user?.email_verified_at ? 'Active' : 'Inactive';
}

function mapUserRow(user) {
  const roleSlug = user.roles?.[0]?.name ?? '';
  const subscription = deriveSubscription(user);
  const status = deriveStatus(user);
  return {
    ...user,
    key: user.id,
    displayId: formatUserId(user.id),
    avatarInitial: getInitials(user.name),
    roleLabel: roleSlug ? normalizeRoleLabel(roleSlug) : '—',
    roleSlug: String(roleSlug).toLowerCase(),
    subscription,
    subscriptionKey: subscription.toLowerCase(),
    status,
    statusKey: status.toLowerCase(),
    registered: formatRegisteredDate(user.created_at),
    lastLogin: user.last_login_at ? formatRegisteredDate(user.last_login_at) : '—',
  };
}

function matchesSearch(user, query) {
  if (!query.trim()) return true;
  const q = query.trim().toLowerCase();
  return (
    String(user.id).includes(q) ||
    formatUserId(user.id).toLowerCase().includes(q) ||
    (user.name || '').toLowerCase().includes(q) ||
    (user.email || '').toLowerCase().includes(q)
  );
}

function Pill({ children, className }) {
  return <span className={`users-pill ${className}`}>{children}</span>;
}

function subscriptionPillClass(key) {
  if (key === 'basic') return 'users-pill--subscription-basic';
  if (key === 'premium') return 'users-pill--subscription-premium';
  return 'users-pill--subscription-free';
}

function statusPillClass(key) {
  if (key === 'suspended') return 'users-pill--status-suspended';
  if (key === 'inactive') return 'users-pill--status-inactive';
  return 'users-pill--status-active';
}

function isUserSuspendedOrInactive(record) {
  const key = record?.statusKey ?? String(record?.status ?? '').toLowerCase();
  return key === 'suspended' || key === 'inactive';
}

function UserRowActions({ record, onView, onMenuAction }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const itemRowStyle = { padding: '11px 18px', height: 'auto', lineHeight: 1.4 };
  const iconStyle = { fontSize: 16, color: '#595959' };
  const labelStyle = { color: '#1A1A1A', fontSize: 14, fontWeight: 400 };
  const showActivate = isUserSuspendedOrInactive(record);

  const menuItems = useMemo(
    () => [
      {
        key: 'edit',
        icon: <EditOutlined style={iconStyle} />,
        label: <span style={labelStyle}>Edit User</span>,
        style: itemRowStyle,
      },
      showActivate
        ? {
            key: 'activate',
            icon: <UserAddOutlined style={iconStyle} />,
            label: <span style={labelStyle}>Activate User</span>,
            style: itemRowStyle,
          }
        : {
            key: 'suspend',
            icon: <UserDeleteOutlined style={iconStyle} />,
            label: <span style={labelStyle}>Suspend User</span>,
            style: itemRowStyle,
          },
      {
        key: 'delete',
        icon: <DeleteOutlined style={iconStyle} />,
        label: <span style={labelStyle}>Delete User</span>,
        style: itemRowStyle,
      },
    ],
    [showActivate],
  );

  return (
    <Space size={4} className="users-row-actions" onClick={(e) => e.stopPropagation()}>
      <Button
        type="text"
        size="small"
        className="users-row-actions__view"
        icon={<EyeOutlined style={{ fontSize: 16, color: '#595959' }} />}
        aria-label="View user"
        onClick={(e) => {
          e.stopPropagation();
          onView(record);
        }}
      />
      <ConfigProvider theme={{ components: { Menu: { itemHoverBg: '#F9F9F9', itemMarginBlock: 0 } } }}>
        <Dropdown
          trigger={['click']}
          placement="bottomRight"
          onOpenChange={setMenuOpen}
          overlayStyle={{
            minWidth: 200,
            borderRadius: 12,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.12)',
          }}
          menu={{
            items: menuItems,
            onClick: ({ key, domEvent }) => {
              domEvent?.stopPropagation();
              setMenuOpen(false);
              onMenuAction(key, record);
            },
            style: {
              borderRadius: 12,
              border: '1px solid #E8E8E8',
              padding: '8px 0',
              boxShadow: 'none',
            },
          }}
        >
          <Button
            type="text"
            size="small"
            className={`users-row-actions__more${menuOpen ? ' users-row-actions__more--open' : ''}`}
            aria-label="More actions"
            aria-expanded={menuOpen}
            icon={
              <MoreOutlined
                style={{ fontSize: 16, color: menuOpen ? '#fff' : '#595959', fontWeight: 700 }}
              />
            }
          />
        </Dropdown>
      </ConfigProvider>
    </Space>
  );
}

export function Users() {
  const navigate = useNavigate();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmUser, setConfirmUser] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [subscriptionFilter, setSubscriptionFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [goToPage, setGoToPage] = useState('');
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  const { data, isLoading, error, refetch } = useGetUsersQuery({
    page,
    per_page: pageSize,
  });
  const [bulkToggleStatus, { isLoading: bulkToggling }] = useBulkToggleUserStatusMutation();
  const [toggleUserStatus] = useToggleUserStatusMutation();

  const allUsers = useMemo(() => {
    const users = data?.users;
    return Array.isArray(users) ? users : [];
  }, [data]);

  const serverMeta = data?.meta;

  const tabCounts = useMemo(() => {
    const counts = { all: allUsers.length };
    USER_TABS.forEach((tab) => {
      if (tab.key === 'all') return;
      counts[tab.key] = allUsers.filter((u) => userMatchesTab(u, tab.key)).length;
    });
    return counts;
  }, [allUsers]);

  const filteredUsers = useMemo(() => {
    return allUsers
      .filter((u) => userMatchesTab(u, activeTab))
      .filter((u) => matchesSearch(u, search))
      .filter((u) => {
        if (statusFilter === 'all') return true;
        const row = mapUserRow(u);
        return row.statusKey === statusFilter;
      })
      .filter((u) => {
        if (subscriptionFilter === 'all') return true;
        const row = mapUserRow(u);
        return row.subscriptionKey === subscriptionFilter;
      });
  }, [allUsers, activeTab, search, statusFilter, subscriptionFilter]);

  const tableData = useMemo(
    () => filteredUsers.map(mapUserRow),
    [filteredUsers],
  );

  const total = serverMeta?.total ?? tableData.length;
  const totalPages = serverMeta?.last_page ?? Math.max(1, Math.ceil(total / pageSize) || 1);
  const currentPage = serverMeta?.current_page ?? Math.min(page, totalPages);

  const pagedData = useMemo(() => tableData, [tableData]);

  const handleView = useCallback(
    (record) => {
      if (!record?.id) return;
      navigate(`${APP_PREFIX_PATH}/users/${record.id}/details`, {
        state: { user: record },
      });
    },
    [navigate],
  );

  const handleRowMenuAction = useCallback(
    (key, record) => {
      switch (key) {
        case 'edit':
          if (!record?.id) return;
          navigate(`${APP_PREFIX_PATH}/users/${record.id}/details`, {
            state: { user: record },
          });
          break;
        case 'suspend':
          setConfirmUser(record);
          setConfirmAction('suspend');
          break;
        case 'activate':
          toggleUserStatus({ id: record.id, status: 'active' })
            .unwrap()
            .then(() => {
              message.success('User activated');
              refetch();
            })
            .catch((err) => {
              message.error(err?.data?.message || 'Failed to activate user');
            });
          break;
        case 'delete':
          setConfirmUser(record);
          setConfirmAction('delete');
          break;
        default:
          break;
      }
    },
    [navigate, toggleUserStatus, refetch],
  );

  const handleBulkStatus = useCallback(
    async (status) => {
      if (!selectedRowKeys.length) return;
      try {
        const result = await bulkToggleStatus({
          status,
          user_ids: selectedRowKeys,
        }).unwrap();
        message.success(result?.message ?? 'Bulk update completed');
        setSelectedRowKeys([]);
        refetch();
      } catch (err) {
        message.error(err?.data?.message || 'Bulk action failed');
      }
    },
    [selectedRowKeys, bulkToggleStatus, refetch],
  );

  const isStudentsTab = activeTab === 'students';
  const showBulkSelection = !isStudentsTab;
  const hasBulkSelection = showBulkSelection && selectedRowKeys.length > 0;

  const columns = useMemo(() => {
    const cols = [
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
        width: 200,
        render: (name, record) => (
          <Space size={10}>
            <Avatar
              size={32}
              style={{
                backgroundColor: theme.primaryLight,
                color: theme.primary,
                fontSize: 12,
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              {record.avatarInitial}
            </Avatar>
            <Text style={{ color: theme.textPrimary, fontWeight: 500 }}>{name}</Text>
          </Space>
        ),
      },
      {
        title: 'User ID',
        dataIndex: 'displayId',
        key: 'displayId',
        width: 110,
        render: (v) => <Text style={{ color: theme.textSecondary }}>{v}</Text>,
      },
      {
        title: 'Email',
        dataIndex: 'email',
        key: 'email',
        ellipsis: true,
      },
    ];

    if (!isStudentsTab) {
      cols.push({
        title: 'Role',
        key: 'role',
        width: 120,
        render: (_, record) =>
          record.roleLabel === '—' ? (
            <Text type="secondary">—</Text>
          ) : (
            <Pill className="users-pill--role">{record.roleLabel}</Pill>
          ),
      });
    }

    cols.push(
      {
        title: 'Subscription',
        dataIndex: 'subscription',
        key: 'subscription',
        width: 120,
        render: (v, record) => (
          <Pill className={subscriptionPillClass(record.subscriptionKey)}>{v}</Pill>
        ),
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        width: 110,
        render: (v, record) => <Pill className={statusPillClass(record.statusKey)}>{v}</Pill>,
      },
      {
        title: 'Registered',
        dataIndex: 'registered',
        key: 'registered',
        width: 130,
      },
      {
        title: 'Last Login',
        dataIndex: 'lastLogin',
        key: 'lastLogin',
        width: 130,
        render: (v) => <Text style={{ color: theme.textSecondary }}>{v}</Text>,
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 88,
        fixed: 'right',
        render: (_, record) => (
          <UserRowActions record={record} onView={handleView} onMenuAction={handleRowMenuAction} />
        ),
      },
    );

    return cols;
  }, [handleView, handleRowMenuAction, isStudentsTab]);

  const rowSelection = useMemo(() => {
    if (!showBulkSelection) return undefined;
    return {
      selectedRowKeys,
      onChange: setSelectedRowKeys,
      columnWidth: 48,
    };
  }, [selectedRowKeys, showBulkSelection]);

  const handleAdd = () => {
    setIsModalVisible(true);
  };

  const handleGoToPage = () => {
    const n = parseInt(goToPage, 10);
    if (!Number.isNaN(n) && n >= 1 && n <= totalPages) {
      setPage(n);
    }
    setGoToPage('');
  };

  const tabItems = USER_TABS.map((tab) => ({
    key: tab.key,
    label: (
      <span className="users-tab-label">
        {tab.label}
        <span className="users-tab-count">{tabCounts[tab.key] ?? 0}</span>
      </span>
    ),
  }));

  return (
    <div style={{ minHeight: '100%', background: '#fff' }}>
      <Card
        bordered={false}
        style={{
          borderRadius: theme.radius.card,
          border: `1px solid ${theme.border}`,
        }}
        bodyStyle={{ padding: 24 }}
      >
        <Row justify="space-between" align="top" gutter={[16, 16]} style={{ marginBottom: 8 }}>
          <Col flex="auto" style={{ minWidth: 0 }}>
            <Title level={2} style={{ marginBottom: 4, color: theme.textPrimary }}>
              User Management
            </Title>
            <Text style={{ color: theme.textSecondary, fontSize: 15 }}>Manage all your users</Text>
          </Col>
          <Col>
            <div className="users-header-actions">
              <Button icon={<FileTextOutlined />} className="users-btn-export">
                Export
              </Button>
              <Can resource="user" action="store">
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  className="users-btn-create"
                  onClick={handleAdd}
                >
                  Create User
                </Button>
              </Can>
            </div>
          </Col>
        </Row>

        <ConfigProvider theme={{ token: { colorPrimary: theme.primary } }}>
          <Tabs
            activeKey={activeTab}
            onChange={(key) => {
              setActiveTab(key);
              setPage(1);
              setSelectedRowKeys([]);
            }}
            items={tabItems}
            className="users-role-tabs"
          />

          <div className="subscriptions-toolbar">
            <div className="subscriptions-toolbar__search">
              <Input
                className="subscriptions-toolbar__field--search-input"
                prefix={<SearchOutlined style={{ color: theme.textSecondary }} />}
                placeholder="Search users, content, tests..."
                allowClear
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                style={{ borderRadius: theme.radius.input }}
              />
            </div>
            <div className="subscriptions-toolbar__filters">
              <Select
                className="subscriptions-toolbar__field subscriptions-toolbar__field--select"
                value={statusFilter}
                onChange={(v) => {
                  setStatusFilter(v);
                  setPage(1);
                }}
                options={STATUS_OPTIONS}
                style={{ borderRadius: theme.radius.input }}
              />
              <Select
                className="subscriptions-toolbar__field subscriptions-toolbar__field--select"
                value={subscriptionFilter}
                onChange={(v) => {
                  setSubscriptionFilter(v);
                  setPage(1);
                }}
                options={SUBSCRIPTION_OPTIONS}
                style={{ borderRadius: theme.radius.input }}
              />
              <DatePicker.RangePicker
                className="subscriptions-toolbar__field subscriptions-toolbar__field--range"
                placeholder={['Start date', 'End date']}
                suffixIcon={<CalendarOutlined />}
                style={{ borderRadius: theme.radius.input }}
              />
            </div>
          </div>

          <div
            className={`users-table-edge${hasBulkSelection ? ' users-table-edge--with-bulk' : ''}`}
          >
            {hasBulkSelection ? (
              <div className="users-bulk-bar" role="region" aria-label="Bulk actions">
                <span className="users-bulk-bar__label">
                  {selectedRowKeys.length} user{selectedRowKeys.length === 1 ? '' : 's'} selected
                </span>
                <div className="users-bulk-bar__actions">
                  <Button
                    className="users-bulk-bar__btn"
                    loading={bulkToggling}
                    onClick={() => handleBulkStatus('active')}
                  >
                    Activate
                  </Button>
                  <Button
                    className="users-bulk-bar__btn"
                    loading={bulkToggling}
                    onClick={() => handleBulkStatus('suspended')}
                  >
                    Suspend
                  </Button>
                  <Button
                    className="users-bulk-bar__btn"
                    loading={bulkToggling}
                    onClick={() => handleBulkStatus('inactive')}
                  >
                    Deactivate
                  </Button>
                </div>
              </div>
            ) : null}
            <Table
              rowSelection={rowSelection}
              columns={columns}
              dataSource={pagedData}
              rowKey="id"
              loading={isLoading}
              pagination={false}
              bordered={false}
              size="middle"
              scroll={{ x: isStudentsTab ? 1080 : 1200 }}
            />
          </div>

          {!isLoading && !error && allUsers.length === 0 && (
            <Alert type="info" message="No users found." showIcon style={{ marginTop: 16 }} />
          )}

          {error && (
            <Alert
              type="error"
              message="Error loading users"
              description={error?.data?.message || error?.message || 'Unknown error'}
              showIcon
              closable
              style={{ marginTop: 16 }}
            />
          )}

          <div className="subscriptions-table-footer">
            <div className="subscriptions-table-footer__left">
              <Select
                value={pageSize}
                style={{ width: 120, borderRadius: theme.radius.input }}
                options={[10, 15, 25, 50].map((n) => ({
                  value: n,
                  label: `${n} / page`,
                }))}
                onChange={(v) => {
                  setPageSize(v);
                  setPage(1);
                }}
              />
              <Text style={{ color: theme.textSecondary }}>Go to</Text>
              <Input
                value={goToPage}
                onChange={(e) => setGoToPage(e.target.value.replace(/\D/g, ''))}
                onPressEnter={handleGoToPage}
                onBlur={handleGoToPage}
                style={{ width: 56, borderRadius: theme.radius.input }}
              />
            </div>
            <div className="subscriptions-table-footer__right">
              <Text style={{ color: theme.textSecondary }}>Total {total} items</Text>
              <Pagination
                current={currentPage}
                total={total}
                pageSize={pageSize}
                showSizeChanger={false}
                onChange={(p) => setPage(p)}
              />
            </div>
          </div>
        </ConfigProvider>
      </Card>

      <CreateUserModal
        open={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onSuccess={refetch}
      />

      <UserActionConfirmModal
        open={confirmAction === 'suspend' || confirmAction === 'delete'}
        variant={confirmAction}
        userId={confirmUser?.id}
        userName={confirmUser?.name}
        onClose={() => {
          setConfirmAction(null);
          setConfirmUser(null);
        }}
        onSuccess={() => {
          refetch();
          setConfirmAction(null);
          setConfirmUser(null);
        }}
      />
    </div>
  );
}

export default Users;
