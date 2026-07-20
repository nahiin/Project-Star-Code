import React, { useCallback, useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import {
  Avatar,
  Button,
  Card,
  Col,
  ConfigProvider,
  DatePicker,
  Divider,
  Dropdown,
  Form,
  Input,
  Checkbox,
  message,
  Modal,
  Pagination,
  Radio,
  Row,
  Select,
  Space,
  Table,
  Tabs,
  Typography,
  InputNumber,
  Spin,
} from 'antd';
import ApexChart from 'react-apexcharts';
import {
  CalendarOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  CreditCardOutlined,
  DownloadOutlined,
  EyeOutlined,
  MoreOutlined,
  FileTextOutlined,
  RedoOutlined,
  RiseOutlined,
  SearchOutlined,
  SwapOutlined,
  SyncOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons';
import { Tick02Icon } from '@hugeicons/core-free-icons';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import HugeIcon from 'components/util-components/HugeIcon';
import {
  useGetAllSubscriptionsQuery,
  useGetActiveSubscriptionsCountQuery,
  useCancelSubscriptionMutation,
  useRenewSubscriptionMutation,
  useUpgradeSubscriptionMutation,
  useBulkSubscriptionActionMutation,
  useExportSubscriptionsMutation,
  useGetSubscriptionPlansQuery,
  useLazyGetSubscriptionPlanByIdQuery,
  useCreateSubscriptionPlanMutation,
  useUpdateSubscriptionPlanMutation,
  useDeleteSubscriptionPlanMutation,
} from 'store/api/subscriptionsApi';
import {
  useGetInvoiceStatisticsQuery,
  useGetInvoicesQuery,
  useMarkInvoicePaidMutation,
  useMarkInvoiceFailedMutation,
  useRefundInvoiceMutation,
} from 'store/api/invoicesApi';
import { downloadBlob } from 'utils/downloadFile';
import './subscriptions-tables.css';

const { Title, Text } = Typography;

/** Theme from spec */
const theme = {
  primary: '#C8920A',
  primaryHover: '#B07F08',
  primaryLight: '#FEF3D7',
  border: '#E8E8E8',
  textPrimary: '#1A1A1A',
  textSecondary: '#888888',
  background: '#FFFFFF',
  pageBg: '#FFFFFF',
  dangerColor: '#E53935',
  radius: { card: 12, button: 8, input: 8 },
};

/** Tinted outline buttons — saturated border/text + light fill (same pattern as User Details) */
const btnTintGold = {
  border: '1px solid #D4A017',
  color: '#D4A017',
  backgroundColor: '#FFFBEB',
  borderRadius: 10,
  fontWeight: 500,
};
const btnTintNeutral = {
  border: '1px solid #E5E7EB',
  color: '#374151',
  backgroundColor: '#FAFAFA',
  borderRadius: 10,
  fontWeight: 500,
};

/** Archive modal — solid destructive (spec red) */
const btnArchiveConfirm = {
  backgroundColor: '#FF4D4F',
  border: '1px solid #FF4D4F',
  color: '#FFFFFF',
  borderRadius: 10,
  fontWeight: 600,
};

/** Fixed size stops layout jump when menu opens; open state only changes fill + ring */
const ACTION_MENU_ICON = '#595959';
const ROW_ACTION_ICON_BTN = {
  width: 28,
  height: 28,
  minWidth: 28,
  padding: 0,
  margin: 0,
  border: 'none',
  borderRadius: 6,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  lineHeight: 1,
};

function rowMenuTriggerStyle(open) {
  return {
    ...ROW_ACTION_ICON_BTN,
    background: open ? '#FFF8E1' : 'transparent',
    boxShadow: open ? '0 0 0 3px rgba(255, 214, 102, 0.55)' : 'none',
    transition: 'background 0.15s ease, box-shadow 0.15s ease',
  };
}

/** rc-dialog applies scroll on `.ant-modal-body` via `bodyStyle` (not `styles.body` on antd 5.3) */
const SUBSCRIPTION_MODAL_BODY_STYLE = {
  maxHeight: 'calc(100vh - 350px)',
  overflowY: 'auto',
  overflowX: 'hidden',
  WebkitOverflowScrolling: 'touch',
};

const MODAL_FORM = {
  centered: true,
  width: 640,
  rootStyle: { padding: '24px 16px' },
  bodyStyle: SUBSCRIPTION_MODAL_BODY_STYLE,
  styles: {
    content: {
      maxWidth: 'min(640px, calc(100vw - 32px))',
    },
  },
};

const MODAL_ARCHIVE = {
  centered: true,
  width: 440,
  rootStyle: { padding: '24px 16px' },
  bodyStyle: SUBSCRIPTION_MODAL_BODY_STYLE,
  styles: {
    content: {
      maxWidth: 'min(440px, calc(100vw - 32px))',
    },
  },
};

const summaryCards = [
  { key: 'totalActiveSubscriptions', label: 'Total Active Subs', value: 892, icon: <UsergroupAddOutlined /> },
  { key: 'newThisMonth', label: 'New This Month', value: 67, icon: <RiseOutlined /> },
  { key: 'expiringSoon', label: 'Expiring Soon (30 days)', value: 23, icon: <ClockCircleOutlined /> },
  { key: 'churnedThisMonth', label: 'Churned This Month', value: 15, icon: <RiseOutlined /> },
];

const badgeStyles = {
  Basic: { color: '#ffffff', background: '#5b7df7', border: '1px solid #5b7df7' },
  Premium: { color: '#ffffff', background: '#1fb35f', border: '1px solid #1fb35f' },
  Free: { color: '#8c8c8c', background: '#f5f5f5', border: '1px solid #d9d9d9' },
  Active: { color: '#ffffff', background: '#1fb35f', border: '1px solid #1fb35f' },
  Inactive: { color: '#ffffff', background: '#fa8c16', border: '1px solid #fa8c16' },
  Suspended: { color: '#ffffff', background: '#f5222d', border: '1px solid #f5222d' },
  Canceled: { color: '#ffffff', background: '#fa8c16', border: '1px solid #fa8c16' },
  Cancelled: { color: '#ffffff', background: '#fa8c16', border: '1px solid #fa8c16' },
};

function computeSubscriptionSummaryStats(rows) {
  const now = dayjs();
  const monthStart = now.startOf('month');
  const in30Days = now.add(30, 'day');
  let newThisMonth = 0;
  let expiringSoon = 0;
  let churnedThisMonth = 0;

  rows.forEach((row) => {
    const sub = row.subscription ?? row;
    const status = String(sub?.status || '').toLowerCase();
    const started = sub?.started_at ? dayjs(sub.started_at) : null;
    const ends = sub?.ends_at ? dayjs(sub.ends_at) : null;

    if (started?.isValid() && !started.isBefore(monthStart, 'day')) newThisMonth += 1;
    if (
      status === 'active' &&
      ends?.isValid() &&
      !ends.isBefore(now, 'day') &&
      !ends.isAfter(in30Days, 'day')
    ) {
      expiringSoon += 1;
    }
    if (
      (status === 'canceled' || status === 'cancelled') &&
      ends?.isValid() &&
      !ends.isBefore(monthStart, 'day')
    ) {
      churnedThisMonth += 1;
    }
  });

  return { newThisMonth, expiringSoon, churnedThisMonth };
}

/** Map subscription list item → table row (supports nested user / plan if present). */
function mapSubscriptionToRow(sub) {
  if (!sub || typeof sub !== 'object') return null;
  const name =
    sub.user?.name ?? sub.user_name ?? (sub.user_id != null ? `User #${sub.user_id}` : '—');
  const initial = String(name).trim().charAt(0).toUpperCase() || 'U';
  const rawStatus = sub.status != null ? String(sub.status) : '';
  const statusLabel =
    rawStatus.length > 0
      ? rawStatus.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      : '—';
  const paid = sub.amount_paid;
  const amount =
    paid != null && paid !== '' && !Number.isNaN(Number(paid)) ? Number(paid) : 0;
  return {
    id: sub.id,
    userId: sub.user_id != null ? String(sub.user_id) : '',
    name,
    email: sub.user?.email ?? sub.user_email ?? '—',
    avatarInitial: initial,
    planType:
      sub.subscription_plan?.name ??
      sub.plan?.name ??
      sub.plan_name ??
      (sub.subscription_plan_id != null ? `Plan #${sub.subscription_plan_id}` : '—'),
    startDate: sub.started_at,
    endDate: sub.ends_at,
    status: statusLabel,
    amount,
    subscription: sub,
  };
}

const renderBadge = (value) => {
  const style = badgeStyles[value] || badgeStyles.Free;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 22,
        padding: '0 8px',
        borderRadius: 5,
        fontSize: 12,
        lineHeight: '18px',
        fontWeight: 500,
        ...style,
      }}
    >
      {value}
    </span>
  );
};

const PLAN_FEATURE_OPTIONS = [
  { value: 'all_content', label: 'All Content Access' },
  { value: 'advanced_tests', label: 'Advanced Tests' },
  { value: 'partnership_programs', label: 'Partnership Programs' },
  { value: 'live_classes', label: 'Live Classes' },
  { value: 'basic_tests', label: 'Basic Tests' },
  { value: 'circle_tasks', label: 'Circle Tasks' },
  { value: 'mentor_access', label: 'Mentor Access' },
  { value: 'priority_support', label: 'Priority Support' },
];

const VIDEO_LIMIT_OPTIONS = [
  { label: '10 videos', value: 10 },
  { label: '25 videos', value: 25 },
  { label: '50 videos', value: 50 },
  { label: '100 videos', value: 100 },
  { label: 'Unlimited', value: 9999 },
];

const TEST_LIMIT_OPTIONS = [
  { label: '5 tests', value: 5 },
  { label: '10 tests', value: 10 },
  { label: '25 tests', value: 25 },
  { label: '50 tests', value: 50 },
  { label: 'Unlimited', value: 9999 },
];

const STORAGE_LIMIT_OPTIONS = [
  { label: '1 GB', value: 1 },
  { label: '5 GB', value: 5 },
  { label: '10 GB', value: 10 },
  { label: '25 GB', value: 25 },
  { label: '50 GB', value: 50 },
];

function slugifyPlanName(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

function parseAnnualPriceFromDescription(description) {
  if (!description) return undefined;
  const match = String(description).match(/annual\s*price\s*:\s*([\d.]+)/i);
  return match ? Number(match[1]) : undefined;
}

function featureKeysFromPlan(plan) {
  const labels = planFeatureDisplayList(plan);
  return labels
    .map((label) => PLAN_FEATURE_OPTIONS.find((o) => o.label === label)?.value)
    .filter(Boolean);
}

function featuresPayloadFromKeys(keys = []) {
  return (keys || [])
    .map((key) => PLAN_FEATURE_OPTIONS.find((o) => o.value === key))
    .filter(Boolean)
    .map(({ label }) => ({
      feature_name: label,
      description: '',
      is_available: true,
      limit_type: 'unlimited',
      limit_value: 0,
    }));
}

function planFeatureDisplayList(plan) {
  if (!plan) return [];
  const raw = plan.features;
  if (!Array.isArray(raw) || !raw.length) return [];
  if (typeof raw[0] === 'object' && raw[0] !== null) {
    return raw.map((f) => f.feature_name || f.description).filter(Boolean);
  }
  return raw.filter((x) => typeof x === 'string');
}

function planFallbackLimits(plan) {
  if (!plan) return [];
  const bits = [];
  if (plan.max_classes != null) bits.push(`Max classes: ${plan.max_classes}`);
  if (plan.max_sessions != null) bits.push(`Max sessions: ${plan.max_sessions}`);
  if (plan.max_subjects != null) bits.push(`Max subjects: ${plan.max_subjects}`);
  if (plan.max_users != null) bits.push(`Max users: ${plan.max_users}`);
  return bits;
}

function formatPlanPriceLine(plan) {
  if (!plan) return '—';
  const price = plan.price != null ? String(plan.price) : '0';
  const cur = plan.currency ? `${plan.currency} ` : '';
  const cycle = plan.billing_cycle ? ` / ${plan.billing_cycle}` : '';
  return `${cur}${price}${cycle}`;
}

function mapPlanToEditFormValues(plan) {
  return {
    name: plan.name,
    monthly_price: Number(plan.price) || 0,
    annual_price: plan.annual_price != null ? Number(plan.annual_price) : parseAnnualPriceFromDescription(plan.description),
    feature_keys: featureKeysFromPlan(plan),
    max_videos_per_month: plan.max_sessions ?? undefined,
    max_tests_per_month: plan.max_subjects ?? undefined,
    storage_limit: plan.max_classes ?? undefined,
    visibility: plan.is_active === false ? 'private' : 'public',
  };
}

function buildPlanDescription(values) {
  const parts = [];
  if (values.annual_price != null && values.annual_price !== '') {
    parts.push(`Annual price: ${values.annual_price}`);
  }
  return parts.join(' · ');
}

function buildCreatePlanBody(values) {
  return {
    name: values.name,
    slug: slugifyPlanName(values.name),
    description: buildPlanDescription(values),
    price: Number(values.monthly_price),
    currency: 'BDT',
    billing_cycle: 'monthly',
    duration_days: 30,
    max_classes: Number(values.storage_limit) || 0,
    max_sessions: Number(values.max_videos_per_month) || 0,
    max_subjects: Number(values.max_tests_per_month) || 0,
    max_users: 0,
    sequence: 0,
    is_popular: false,
    is_active: values.visibility !== 'private',
    features: featuresPayloadFromKeys(values.feature_keys),
  };
}

function buildUpdatePlanBody(values) {
  return {
    name: values.name,
    slug: slugifyPlanName(values.name),
    description: buildPlanDescription(values),
    price: Number(values.monthly_price),
    currency: 'BDT',
    billing_cycle: 'monthly',
    duration_days: 30,
    max_classes: Number(values.storage_limit) || 0,
    max_sessions: Number(values.max_videos_per_month) || 0,
    max_subjects: Number(values.max_tests_per_month) || 0,
    max_users: 0,
    sequence: 0,
    is_popular: false,
    is_active: values.visibility !== 'private',
  };
}

function SubscriptionRowActions({ record, onMenuAction }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const itemRowStyle = { padding: '11px 18px', height: 'auto', lineHeight: 1.4 };
  const menuItems = [
    {
      key: 'view-details',
      icon: <EyeOutlined style={{ fontSize: 16, color: '#333333' }} />,
      label: <span style={{ color: '#1A1A1A', fontSize: 14, fontWeight: 400 }}>View Details</span>,
      style: itemRowStyle,
    },
    {
      key: 'upgrade-downgrade',
      icon: <SwapOutlined style={{ fontSize: 16, color: '#333333' }} />,
      label: <span style={{ color: '#1A1A1A', fontSize: 14, fontWeight: 400 }}>Upgrade/Downgrade</span>,
      style: itemRowStyle,
    },
    {
      key: 'extend',
      icon: <ClockCircleOutlined style={{ fontSize: 16, color: '#333333' }} />,
      label: <span style={{ color: '#1A1A1A', fontSize: 14, fontWeight: 400 }}>Extend</span>,
      style: itemRowStyle,
    },
    { type: 'divider', style: { margin: '4px 0' } },
    {
      key: 'cancel',
      icon: <CloseCircleOutlined style={{ fontSize: 16, color: '#E53935' }} />,
      label: <span style={{ color: '#E53935', fontSize: 14, fontWeight: 400 }}>Cancel</span>,
      style: itemRowStyle,
    },
  ];

  return (
    <Space size={4} align="center" onClick={(e) => e.stopPropagation()} style={{ display: 'inline-flex', alignItems: 'center' }}>
      <Button
        type="text"
        size="small"
        style={{ ...ROW_ACTION_ICON_BTN, background: 'transparent', boxShadow: 'none' }}
        icon={<EyeOutlined style={{ fontSize: 16, color: ACTION_MENU_ICON }} />}
        aria-label="View user details"
        onClick={(e) => {
          e.stopPropagation();
          onMenuAction('view-details', record);
        }}
      />
      <ConfigProvider theme={{ components: { Menu: { itemHoverBg: '#F9F9F9', itemMarginBlock: 0 } } }}>
        <Dropdown
          trigger={['click']}
          placement="bottomLeft"
          onOpenChange={setMenuOpen}
          overlayStyle={{
            minWidth: 220,
            width: 220,
            borderRadius: 12,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.12)',
            padding: 0,
          }}
          menu={{
            items: menuItems,
            onClick: ({ key, domEvent }) => {
              domEvent?.stopPropagation();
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
            style={rowMenuTriggerStyle(menuOpen)}
            icon={<MoreOutlined style={{ fontSize: 16, color: ACTION_MENU_ICON }} />}
            aria-label="Open row menu"
            aria-expanded={menuOpen}
          />
        </Dropdown>
      </ConfigProvider>
    </Space>
  );
}

/** Billing tab — status / plan badges (emerald like reference) */
const billingGreen = '#10B981';

const billingMetricIconTile = {
  width: 40,
  height: 40,
  borderRadius: 5,
  background: '#F3F4F6',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  color: '#6B7280',
};

const INVOICE_STATUS_STYLES = {
  paid: { background: billingGreen, color: '#fff' },
  pending: { background: '#F59E0B', color: '#fff' },
  failed: { background: '#DC2626', color: '#fff' },
  refunded: { background: '#6B7280', color: '#fff' },
};

function formatInvoiceCurrency(value, currency = 'BDT') {
  const num = Number(value);
  if (Number.isNaN(num)) return '—';
  const symbol = currency === 'BDT' ? '৳' : currency;
  return `${symbol} ${num.toLocaleString('en-US')}`;
}

function formatInvoiceStatusLabel(status) {
  if (status == null || status === '') return '—';
  return String(status)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function mapInvoiceToPaymentRow(invoice) {
  if (!invoice || typeof invoice !== 'object') return null;
  const user = invoice.subscription?.user;
  const name = user?.name ?? '—';
  const initial = String(name).trim().charAt(0).toUpperCase() || 'U';
  const amount = Number(invoice.total) || Number(invoice.amount) || 0;
  const dateRaw = invoice.paid_date ?? invoice.issued_date;
  return {
    id: invoice.id,
    invoiceId: invoice.invoice_number ?? `INV-${invoice.id}`,
    name,
    email: user?.email ?? '',
    avatarInitial: initial,
    plan: invoice.subscription?.plan?.name ?? '—',
    amount,
    currency: invoice.currency ?? 'BDT',
    paymentDate: dateRaw ? dayjs(dateRaw).format('MMM D, YYYY') : '—',
    paymentDateRaw: dateRaw,
    status: formatInvoiceStatusLabel(invoice.status),
    statusKey: String(invoice.status || '').toLowerCase(),
    pdfUrl: invoice.pdf_url,
    invoice,
  };
}

/** API returns `{ paid: { status, count, amount }, ... }`; tolerate array payloads from older docs. */
function normalizeInvoicesByStatus(byStatus) {
  if (!byStatus || typeof byStatus !== 'object') return [];
  if (Array.isArray(byStatus)) {
    return byStatus.map((row) => ({
      status: row?.status ?? '',
      count: Number(row?.count) || 1,
      amount: row?.amount ?? row?.total,
    }));
  }
  return Object.values(byStatus).map((row) => ({
    status: row?.status ?? '',
    count: Number(row?.count) || 0,
    amount: row?.amount,
  }));
}

function getStatusCount(byStatus, statusKey) {
  const row = normalizeInvoicesByStatus(byStatus).find(
    (r) => String(r.status).toLowerCase() === statusKey,
  );
  return row?.count ?? 0;
}

function buildBillingMetricCards(stats) {
  const totalInvoices = Number(stats?.total_invoices) || 0;
  const totalRevenue = stats?.total_revenue ?? 0;
  const pendingAmount = stats?.pending_amount ?? 0;
  const refundedAmount = stats?.refunded_amount ?? 0;
  const paidCount = getStatusCount(stats?.invoices_by_status, 'paid');
  const successRate = totalInvoices > 0 ? Math.round((paidCount / totalInvoices) * 100) : 0;

  return [
    {
      key: 'revenue',
      label: 'Total Revenue',
      value: formatInvoiceCurrency(totalRevenue),
      revenueStyle: true,
    },
    {
      key: 'success',
      label: 'Success Rate',
      value: `${successRate}%`,
      icon: <RiseOutlined />,
    },
    {
      key: 'pending',
      label: 'Pending Amount',
      value: formatInvoiceCurrency(pendingAmount),
      icon: <CreditCardOutlined />,
    },
    {
      key: 'refunds',
      label: 'Refunded Amount',
      value: formatInvoiceCurrency(refundedAmount),
      icon: <RedoOutlined />,
    },
  ];
}

const mrrSeries = [{ name: 'MRR ৳', data: [120, 135, 148, 160, 175, 190, 205, 218, 230, 242, 255, 268] }];
const mrrOptions = {
  chart: { type: 'line', toolbar: { show: false }, zoom: { enabled: false } },
  stroke: { curve: 'smooth', width: 3 },
  colors: [theme.primary],
  xaxis: {
    categories: ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'],
  },
  yaxis: {
    min: 0,
    max: 280,
    tickAmount: 4,
    labels: { formatter: (val) => `৳${val}K` },
  },
  grid: { borderColor: '#f0f0f0', strokeDashArray: 4 },
  dataLabels: { enabled: false },
  markers: { size: 4 },
};

const paymentMethodDonutSeries = [45, 35, 15, 5];
const paymentMethodDonutOptions = {
  chart: { type: 'donut', toolbar: { show: false } },
  labels: ['UPI', 'Card', 'Net Banking', 'Wallet'],
  colors: ['#14B8A8', theme.primary, '#38BDF8', '#F59E0B'],
  legend: { position: 'right', fontSize: '13px' },
  plotOptions: { pie: { donut: { size: '62%' } } },
  dataLabels: { enabled: true, formatter: (val) => `${Math.round(val)}%` },
};

const failedPaymentReasons = [
  { label: 'Insufficient Balance', count: 5 },
  { label: 'Card Expired', count: 3 },
  { label: 'Network Error', count: 2 },
  { label: 'Payment Gateway Issue', count: 2 },
];

function BillingRowActions({ record, onAction }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const itemRowStyle = { padding: '11px 18px', height: 'auto', lineHeight: 1.4 };
  const refundRed = '#DC2626';
  const statusKey = record.statusKey;
  const menuItems = [
    {
      key: 'download',
      icon: <DownloadOutlined style={{ fontSize: 16, color: '#333333' }} />,
      label: <span style={{ color: '#1A1A1A', fontSize: 14 }}>Download Receipt</span>,
      style: itemRowStyle,
      disabled: !record.pdfUrl,
    },
    ...(statusKey === 'pending'
      ? [
          {
            key: 'mark-paid',
            icon: <CreditCardOutlined style={{ fontSize: 16, color: '#333333' }} />,
            label: <span style={{ color: '#1A1A1A', fontSize: 14 }}>Mark as Paid</span>,
            style: itemRowStyle,
          },
          {
            key: 'mark-failed',
            icon: <CloseCircleOutlined style={{ fontSize: 16, color: refundRed }} />,
            label: <span style={{ color: refundRed, fontSize: 14 }}>Mark as Failed</span>,
            style: itemRowStyle,
          },
        ]
      : []),
    ...(statusKey === 'paid'
      ? [
          { type: 'divider', style: { margin: '4px 0' } },
          {
            key: 'refund',
            icon: <SyncOutlined style={{ fontSize: 16, color: refundRed }} />,
            label: <span style={{ color: refundRed, fontSize: 14 }}>Issue Refund</span>,
            style: itemRowStyle,
          },
        ]
      : []),
  ];

  return (
    <Space size={4} align="center" onClick={(e) => e.stopPropagation()} style={{ display: 'inline-flex', alignItems: 'center' }}>
      <Button
        type="text"
        size="small"
        style={{ ...ROW_ACTION_ICON_BTN, background: 'transparent', boxShadow: 'none' }}
        icon={<EyeOutlined style={{ fontSize: 16, color: ACTION_MENU_ICON }} />}
        aria-label="View payment"
        onClick={(e) => {
          e.stopPropagation();
          onAction('view', record);
        }}
      />
      <ConfigProvider theme={{ components: { Menu: { itemHoverBg: '#F9F9F9', itemMarginBlock: 0 } } }}>
        <Dropdown
          trigger={['click']}
          placement="bottomLeft"
          onOpenChange={setMenuOpen}
          overlayStyle={{
            minWidth: 220,
            width: 220,
            borderRadius: 12,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.12)',
            padding: 0,
          }}
          menu={{
            items: menuItems,
            onClick: ({ key, domEvent }) => {
              domEvent?.stopPropagation();
              onAction(key, record);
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
            style={rowMenuTriggerStyle(menuOpen)}
            icon={<MoreOutlined style={{ fontSize: 16, color: ACTION_MENU_ICON }} />}
            aria-label="Billing actions"
            aria-expanded={menuOpen}
          />
        </Dropdown>
      </ConfigProvider>
    </Space>
  );
}

const paymentHistoryInvoiceGold = '#D4A017';

const getPaymentHistoryColumns = (onAction) => [
  {
    title: 'Invoice ID',
    dataIndex: 'invoiceId',
    key: 'invoiceId',
    render: (v) => (
      <Text style={{ color: paymentHistoryInvoiceGold, fontWeight: 600 }}>{v}</Text>
    ),
  },
  {
    title: 'User Name',
    dataIndex: 'name',
    key: 'name',
    render: (_, r) => (
      <Space>
        <Avatar size={24} style={{ backgroundColor: theme.primaryLight, color: theme.primary, fontSize: 11 }}>
          {r.avatarInitial}
        </Avatar>
        <Text>{r.name}</Text>
      </Space>
    ),
  },
  {
    title: 'Plan',
    dataIndex: 'plan',
    key: 'plan',
    render: (v) => (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '3px 10px',
          borderRadius: 6,
          fontSize: 13,
          fontWeight: 500,
          background: billingGreen,
          color: '#fff',
        }}
      >
        {v}
      </span>
    ),
  },
  {
    title: 'Amount',
    dataIndex: 'amount',
    key: 'amount',
    render: (v, r) => formatInvoiceCurrency(v, r.currency),
  },
  { title: 'Payment Date', dataIndex: 'paymentDate', key: 'paymentDate' },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
    render: (v, r) => {
      const style = INVOICE_STATUS_STYLES[r.statusKey] ?? INVOICE_STATUS_STYLES.pending;
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '3px 10px',
            borderRadius: 6,
            fontSize: 13,
            fontWeight: 500,
            ...style,
          }}
        >
          {v}
        </span>
      );
    },
  },
  {
    title: 'Actions',
    key: 'actions',
    render: (_, record) => <BillingRowActions record={record} onAction={onAction} />,
  },
];

function BillingPaymentsTab() {
  const [paymentHistorySelectedRowKeys, setPaymentHistorySelectedRowKeys] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [dateRange, setDateRange] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [invoiceDialog, setInvoiceDialog] = useState(null);
  const [actionForm] = Form.useForm();

  const { data: statistics, isLoading: statsLoading } = useGetInvoiceStatisticsQuery();
  const { data: invoices = [], isLoading: invoicesLoading, isFetching: invoicesFetching } = useGetInvoicesQuery();
  const [markPaid, { isLoading: markingPaid }] = useMarkInvoicePaidMutation();
  const [markFailed, { isLoading: markingFailed }] = useMarkInvoiceFailedMutation();
  const [refundInvoice, { isLoading: refunding }] = useRefundInvoiceMutation();

  const billingMetricCards = useMemo(() => buildBillingMetricCards(statistics), [statistics]);

  const paymentHistoryRows = useMemo(() => {
    const rows = (Array.isArray(invoices) ? invoices : [])
      .map(mapInvoiceToPaymentRow)
      .filter(Boolean);
    const q = searchText.trim().toLowerCase();
    let filtered = rows;
    if (q) {
      filtered = filtered.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.invoiceId.toLowerCase().includes(q) ||
          String(r.id).toLowerCase().includes(q),
      );
    }
    if (dateRange?.[0] && dateRange?.[1]) {
      const start = dateRange[0].startOf('day');
      const end = dateRange[1].endOf('day');
      filtered = filtered.filter((r) => {
        if (!r.paymentDateRaw) return false;
        const d = dayjs(r.paymentDateRaw);
        return !d.isBefore(start, 'day') && !d.isAfter(end, 'day');
      });
    }
    return filtered;
  }, [invoices, searchText, dateRange]);

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return paymentHistoryRows.slice(start, start + pageSize);
  }, [paymentHistoryRows, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [searchText, dateRange, pageSize]);

  const handleBillingAction = useCallback((key, record) => {
    if (key === 'view') {
      setInvoiceDialog({ type: 'view', record });
      return;
    }
    if (key === 'download') {
      if (record.pdfUrl) {
        window.open(record.pdfUrl, '_blank', 'noopener,noreferrer');
      } else {
        message.warning('No receipt PDF available for this invoice');
      }
      return;
    }
    if (key === 'mark-paid') {
      actionForm.resetFields();
      actionForm.setFieldsValue({ paid_date: dayjs() });
      setInvoiceDialog({ type: 'mark-paid', record });
      return;
    }
    if (key === 'mark-failed') {
      actionForm.resetFields();
      setInvoiceDialog({ type: 'mark-failed', record });
      return;
    }
    if (key === 'refund') {
      actionForm.resetFields();
      setInvoiceDialog({ type: 'refund', record });
    }
  }, [actionForm]);

  const paymentHistoryColumns = useMemo(
    () => getPaymentHistoryColumns(handleBillingAction),
    [handleBillingAction],
  );

  const paymentHistoryRowSelection = useMemo(
    () => ({
      selectedRowKeys: paymentHistorySelectedRowKeys,
      onChange: setPaymentHistorySelectedRowKeys,
      columnWidth: 48,
    }),
    [paymentHistorySelectedRowKeys],
  );

  const submitInvoiceAction = useCallback(async () => {
    if (!invoiceDialog?.record) return;
    const invoiceId = invoiceDialog.record.id;
    try {
      if (invoiceDialog.type === 'mark-paid') {
        const values = await actionForm.validateFields();
        await markPaid({
          invoiceId,
          paid_date: values.paid_date?.toISOString?.() ?? dayjs().toISOString(),
          notes: values.notes,
        }).unwrap();
        message.success('Invoice marked as paid');
      } else if (invoiceDialog.type === 'mark-failed') {
        const values = await actionForm.validateFields();
        await markFailed({ invoiceId, notes: values.notes }).unwrap();
        message.success('Invoice marked as failed');
      } else if (invoiceDialog.type === 'refund') {
        const values = await actionForm.validateFields();
        await refundInvoice({ invoiceId, notes: values.notes }).unwrap();
        message.success('Invoice refunded');
      }
      setInvoiceDialog(null);
      actionForm.resetFields();
    } catch (err) {
      message.error(err?.data?.message ?? 'Action failed');
    }
  }, [invoiceDialog, actionForm, markPaid, markFailed, refundInvoice]);

  const actionLoading = markingPaid || markingFailed || refunding;
  const tableLoading = invoicesLoading || invoicesFetching;

  return (
    <>
      <Row gutter={[14, 14]} style={{ marginBottom: 16 }}>
        {billingMetricCards.map((m) => (
          <Col xs={24} sm={12} lg={6} key={m.key}>
            <Card
              bordered
              bodyStyle={{ padding: 20 }}
              style={{ borderRadius: theme.radius.card, borderColor: theme.border }}
            >
              <Spin spinning={statsLoading}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={billingMetricIconTile}>
                      {m.revenueStyle ? (
                        <span style={{ fontSize: 17, fontWeight: 600, color: '#6B7280', lineHeight: 1 }}>৳</span>
                      ) : (
                        <span style={{ fontSize: 18, display: 'inline-flex', lineHeight: 0 }}>{m.icon}</span>
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: 22,
                        fontWeight: 700,
                        lineHeight: 1.2,
                        color: theme.textPrimary,
                        letterSpacing: '-0.02em',
                        minHeight: 28,
                      }}
                    >
                      {statsLoading ? ' ' : m.value}
                    </div>
                  </div>
                  <div
                    style={{
                      marginTop: 8,
                      fontSize: 14,
                      fontWeight: 400,
                      color: '#6B7280',
                      lineHeight: 1.45,
                    }}
                  >
                    {m.label}
                  </div>
                </div>
              </Spin>
            </Card>
          </Col>
        ))}
      </Row>

      <div className="subscriptions-payment-history__head subscriptions-payment-history__head--stacked">
        <Title level={4} className="subscriptions-payment-history__title">
          Payment History
        </Title>
        <div className="subscriptions-toolbar subscriptions-toolbar--billing">
          <div className="subscriptions-toolbar__search">
            <Input
              className="subscriptions-toolbar__field--search-input"
              prefix={<SearchOutlined style={{ color: theme.textSecondary }} />}
              placeholder="Search by name, email, invoice id.."
              allowClear
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ borderRadius: theme.radius.input }}
            />
          </div>
          <div className="subscriptions-toolbar__filters">
            <DatePicker.RangePicker
              className="subscriptions-toolbar__field subscriptions-toolbar__field--range"
              placeholder={['Start date', 'End date']}
              suffixIcon={<CalendarOutlined />}
              value={dateRange}
              onChange={setDateRange}
              style={{ borderRadius: theme.radius.input }}
            />
            <div className="subscriptions-toolbar__field subscriptions-toolbar__field--btn">
              <Button icon={<FileTextOutlined />} style={btnTintGold}>
                Export List
              </Button>
            </div>
          </div>
        </div>
      </div>
      <div className="subscriptions-table-edge">
        <Table
          columns={paymentHistoryColumns}
          dataSource={paginatedRows}
          rowKey="id"
          rowSelection={paymentHistoryRowSelection}
          loading={tableLoading}
          pagination={false}
          bordered={false}
          size="middle"
          scroll={{ x: 1000 }}
          locale={{ emptyText: tableLoading ? ' ' : undefined }}
        />
      </div>
      <div className="subscriptions-table-footer">
        <div className="subscriptions-table-footer__left">
          <Select
            value={pageSize}
            onChange={setPageSize}
            style={{ width: 120, borderRadius: theme.radius.input }}
            options={[
              { value: 10, label: '10 / page' },
              { value: 20, label: '20 / page' },
              { value: 50, label: '50 / page' },
            ]}
          />
        </div>
        <div className="subscriptions-table-footer__right">
          <Text style={{ color: theme.textSecondary }}>
            Total {paymentHistoryRows.length} items
          </Text>
          <Pagination
            current={page}
            total={paymentHistoryRows.length}
            pageSize={pageSize}
            showSizeChanger={false}
            onChange={setPage}
          />
        </div>
      </div>

      <Modal
        {...MODAL_FORM}
        open={Boolean(invoiceDialog)}
        title={
          invoiceDialog?.type === 'view'
            ? `Invoice ${invoiceDialog?.record?.invoiceId ?? ''}`
            : invoiceDialog?.type === 'mark-paid'
              ? 'Mark invoice as paid'
              : invoiceDialog?.type === 'mark-failed'
                ? 'Mark invoice as failed'
                : invoiceDialog?.type === 'refund'
                  ? 'Issue refund'
                  : ''
        }
        onCancel={() => {
          setInvoiceDialog(null);
          actionForm.resetFields();
        }}
        footer={
          invoiceDialog?.type === 'view'
            ? [
                <Button key="close" onClick={() => setInvoiceDialog(null)}>
                  Close
                </Button>,
                invoiceDialog?.record?.pdfUrl ? (
                  <Button
                    key="download"
                    type="primary"
                    icon={<DownloadOutlined />}
                    onClick={() => handleBillingAction('download', invoiceDialog.record)}
                  >
                    Download PDF
                  </Button>
                ) : null,
              ].filter(Boolean)
            : [
                <Button key="cancel" onClick={() => setInvoiceDialog(null)}>
                  Cancel
                </Button>,
                <Button
                  key="submit"
                  type="primary"
                  loading={actionLoading}
                  onClick={submitInvoiceAction}
                >
                  Confirm
                </Button>,
              ]
        }
        destroyOnClose={false}
      >
        {invoiceDialog?.type === 'view' && invoiceDialog.record ? (
          <Space direction="vertical" size={12} style={{ width: '100%' }}>
            <div>
              <Text type="secondary">User</Text>
              <div>{invoiceDialog.record.name}</div>
            </div>
            <div>
              <Text type="secondary">Plan</Text>
              <div>{invoiceDialog.record.plan}</div>
            </div>
            <div>
              <Text type="secondary">Amount</Text>
              <div>
                {formatInvoiceCurrency(invoiceDialog.record.amount, invoiceDialog.record.currency)}
              </div>
            </div>
            <div>
              <Text type="secondary">Status</Text>
              <div>{invoiceDialog.record.status}</div>
            </div>
            <div>
              <Text type="secondary">Issued</Text>
              <div>
                {invoiceDialog.record.invoice?.issued_date
                  ? dayjs(invoiceDialog.record.invoice.issued_date).format('MMM D, YYYY')
                  : '—'}
              </div>
            </div>
            {invoiceDialog.record.invoice?.notes ? (
              <div>
                <Text type="secondary">Notes</Text>
                <div>{invoiceDialog.record.invoice.notes}</div>
              </div>
            ) : null}
          </Space>
        ) : (
          <Form form={actionForm} layout="vertical" validateTrigger={['onBlur']}>
            {invoiceDialog?.type === 'mark-paid' ? (
              <Form.Item
                name="paid_date"
                label="Paid date"
                rules={[{ required: true, message: 'Paid date is required' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            ) : null}
            <Form.Item name="notes" label="Notes">
              <Input.TextArea rows={3} placeholder="Optional notes" />
            </Form.Item>
          </Form>
        )}
      </Modal>

      <Title level={5} style={{ margin: '28px 0 16px', color: theme.textPrimary }}>
        Payment Analytics
      </Title>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card bordered style={{ borderRadius: theme.radius.card, borderColor: theme.border }}>
            <Title level={5} style={{ marginTop: 0, marginBottom: 2 }}>
              Monthly Recurring Revenue
            </Title>
            <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
              Revenue trend over last 12 months
            </Text>
            <ApexChart type="line" height={300} options={mrrOptions} series={mrrSeries} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card bordered style={{ borderRadius: theme.radius.card, borderColor: theme.border, height: '100%' }}>
            <Title level={5} style={{ marginTop: 0, marginBottom: 2 }}>
              Payment Methods Breakdown
            </Title>
            <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
              Distribution of payment methods used
            </Text>
            <ApexChart type="donut" height={320} options={paymentMethodDonutOptions} series={paymentMethodDonutSeries} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            <Card bordered style={{ borderRadius: theme.radius.card, borderColor: theme.border }}>
              <Title level={5} style={{ marginTop: 0, marginBottom: 2 }}>
                Failed Payments
              </Title>
              <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
                Count and reasons for failures
              </Text>
              {failedPaymentReasons.map((row) => (
                <Row key={row.label} justify="space-between" align="middle" style={{ marginBottom: 10 }}>
                  <Space>
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: '#DC3545',
                        display: 'inline-block',
                      }}
                    />
                    <Text>{row.label}</Text>
                  </Space>
                  <Text strong style={{ color: '#DC3545' }}>
                    {row.count}
                  </Text>
                </Row>
              ))}
            </Card>
            <Card bordered style={{ borderRadius: theme.radius.card, borderColor: theme.border }}>
              <Title level={5} style={{ marginTop: 0, marginBottom: 2 }}>
                Refund Rate
              </Title>
              <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
                Percentage and total amount refunded
              </Text>
              <Row gutter={24}>
                <Col span={12}>
                  <Title level={2} style={{ margin: 0, color: theme.textPrimary }}>
                    {statsLoading
                      ? '—'
                      : (() => {
                          const revenue = Number(statistics?.total_revenue) || 0;
                          const refunded = Number(statistics?.refunded_amount) || 0;
                          if (revenue <= 0) return '0%';
                          return `${((refunded / revenue) * 100).toFixed(1)}%`;
                        })()}
                  </Title>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Refund Rate
                  </Text>
                </Col>
                <Col span={12}>
                  <Title level={2} style={{ margin: 0, color: theme.primary }}>
                    {statsLoading ? '—' : formatInvoiceCurrency(statistics?.refunded_amount)}
                  </Title>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Total Refunded
                  </Text>
                </Col>
              </Row>
            </Card>
          </Space>
        </Col>
      </Row>
    </>
  );
}

function PlanCard({ plan, onArchive, onEdit }) {
  const featureLines = planFeatureDisplayList(plan);
  const fallback = planFallbackLimits(plan);
  const lines = featureLines.length ? featureLines : fallback;
  const priceLine = formatPlanPriceLine(plan);
  const subsCount =
    plan.active_subscribers != null && plan.active_subscribers !== ''
      ? Number(plan.active_subscribers).toLocaleString('en-US')
      : '—';

  return (
    <Card
      bordered
      style={{
        borderRadius: theme.radius.card,
        borderColor: theme.border,
        background: theme.background,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
      bodyStyle={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 20 }}
    >
      <Space align="center" style={{ marginBottom: 4 }}>
        <Title level={4} style={{ margin: 0, fontSize: 20, fontWeight: 600, color: theme.textPrimary }}>
          {plan.name}
        </Title>
        {plan.is_popular ? (
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: 4,
              background: theme.primaryLight,
              color: theme.primary,
            }}
          >
            Popular
          </span>
        ) : null}
      </Space>
      <div style={{ marginTop: 8, fontSize: 28, fontWeight: 700, color: theme.textPrimary, lineHeight: 1.2 }}>
        {priceLine}
      </div>
      <Text style={{ display: 'block', marginTop: 16, fontSize: 13, color: '#555555', fontWeight: 500 }}>Features:</Text>
      <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0', flex: 1 }}>
        {(lines.length ? lines : ['No features listed']).map((f, idx) => (
          <li
            key={`${f}-${idx}`}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              marginBottom: 8,
              fontSize: 14,
              color: theme.textPrimary,
            }}
          >
            <span
              style={{
                flexShrink: 0,
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: theme.primaryLight,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 1,
              }}
              aria-hidden
            >
              <HugeIcon icon={Tick02Icon} size={13} color={theme.primary} strokeWidth={2} />
            </span>
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <Divider style={{ margin: '20px 0 12px', borderColor: theme.border }} />
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Text style={{ fontSize: 13, color: theme.textSecondary }}>Active Subscribers</Text>
        <Text strong style={{ fontSize: 13, color: theme.textPrimary }}>
          {subsCount}
        </Text>
      </Row>
      <Row gutter={[10, 10]}>
        <Col span={12}>
          <Button block style={{ ...btnTintGold, height: 40 }} onClick={() => onArchive(plan)}>
            Archive
          </Button>
        </Col>
        <Col span={12}>
          <Button
            type="primary"
            block
            style={{
              borderRadius: theme.radius.button,
              background: theme.primary,
              borderColor: theme.primary,
              height: 40,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = theme.primaryHover;
              e.currentTarget.style.borderColor = theme.primaryHover;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = theme.primary;
              e.currentTarget.style.borderColor = theme.primary;
            }}
            onClick={() => onEdit(plan)}
          >
            Edit Plan
          </Button>
        </Col>
      </Row>
    </Card>
  );
}

function SubscriptionPlanModalFooter({ onCancel, onConfirm, confirmLabel, loading }) {
  return (
    <div className="subscription-plan-modal-footer">
      <Button type="default" className="subscription-plan-modal-footer__cancel" onClick={onCancel}>
        Cancel
      </Button>
      <Button
        type="primary"
        className="subscription-plan-modal-footer__submit"
        loading={loading}
        onClick={onConfirm}
      >
        {confirmLabel}
      </Button>
    </div>
  );
}

function SubscriptionPlanFormFields() {
  return (
    <div className="subscription-plan-form">
      <Form.Item
        name="name"
        label="Plan Name"
        rules={[{ required: true, message: 'Plan name is required' }]}
      >
        <Input placeholder="Write your plan name" />
      </Form.Item>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="monthly_price"
            label="Monthly Price"
            rules={[{ required: true, message: 'Monthly price is required' }]}
          >
            <InputNumber min={0} placeholder="Write your price" style={{ width: '100%' }} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item name="annual_price" label="Annual Price">
            <InputNumber min={0} placeholder="Write your price" style={{ width: '100%' }} />
          </Form.Item>
        </Col>
      </Row>

      <Text strong className="subscription-plan-form__section-title">
        Features
      </Text>
      <div className="subscription-plan-form__panel subscription-plan-form__features-grid">
        <Form.Item name="feature_keys" noStyle>
          <Checkbox.Group options={PLAN_FEATURE_OPTIONS} />
        </Form.Item>
      </div>

      <Text strong className="subscription-plan-form__section-title">
        Limits Configuration
      </Text>
      <Form.Item name="max_videos_per_month" label="Max Videos per Month">
        <Select allowClear placeholder="Select max video count" options={VIDEO_LIMIT_OPTIONS} />
      </Form.Item>
      <Form.Item name="max_tests_per_month" label="Max Tests per Month">
        <Select allowClear placeholder="Select max test count" options={TEST_LIMIT_OPTIONS} />
      </Form.Item>
      <Form.Item name="storage_limit" label="Storage Limit">
        <Select allowClear placeholder="Select storage limit" options={STORAGE_LIMIT_OPTIONS} />
      </Form.Item>

      <Text strong className="subscription-plan-form__section-title">
        Visibility
      </Text>
      <div className="subscription-plan-form__panel subscription-plan-form__visibility">
        <Form.Item name="visibility" initialValue="public" noStyle>
          <Radio.Group className="subscription-plan-form__visibility-group">
            <Radio value="public">
              <span className="subscription-plan-form__visibility-option">
                <span className="subscription-plan-form__visibility-title">Public</span>
                <span className="subscription-plan-form__visibility-desc">Users can see and subscribe</span>
              </span>
            </Radio>
            <Radio value="private">
              <span className="subscription-plan-form__visibility-option">
                <span className="subscription-plan-form__visibility-title">Private</span>
                <span className="subscription-plan-form__visibility-desc">Invitation only</span>
              </span>
            </Radio>
          </Radio.Group>
        </Form.Item>
      </div>
    </div>
  );
}

export function Subscriptions() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('active-subscriptions');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [archivingPlan, setArchivingPlan] = useState(null);
  const [subsDialog, setSubsDialog] = useState(null);
  const [subsPage, setSubsPage] = useState(1);
  const [subsPageSize, setSubsPageSize] = useState(10);
  const [subsSearchText, setSubsSearchText] = useState('');
  const [subsStatusFilter, setSubsStatusFilter] = useState('all');
  const [subsPlanFilter, setSubsPlanFilter] = useState('all');
  const [subsDateRange, setSubsDateRange] = useState(null);
  const [subsSelectedRowKeys, setSubsSelectedRowKeys] = useState([]);

  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [upgradeForm] = Form.useForm();

  const subsListQueryParams = useMemo(() => {
    const params = { per_page: 100 };
    if (subsStatusFilter !== 'all') {
      const status = subsStatusFilter === 'cancelled' ? 'canceled' : subsStatusFilter;
      if (['active', 'canceled', 'expired', 'pending', 'suspended'].includes(status)) {
        params.status = status;
      }
    }
    if (subsPlanFilter !== 'all') params.plan_id = Number(subsPlanFilter);
    if (subsDateRange?.[0]?.isValid()) params.date_from = subsDateRange[0].startOf('day').toISOString();
    if (subsDateRange?.[1]?.isValid()) params.date_to = subsDateRange[1].endOf('day').toISOString();
    const q = subsSearchText.trim();
    if (/^\d+$/.test(q)) params.user_id = Number(q);
    return params;
  }, [subsStatusFilter, subsPlanFilter, subsDateRange, subsSearchText]);

  const { data: allSubsPayload, isLoading: subsLoading, refetch: refetchSubs } =
    useGetAllSubscriptionsQuery(subsListQueryParams);
  const { data: activeSubsCount = 0, isLoading: activeCountLoading } = useGetActiveSubscriptionsCountQuery();
  const [cancelSubscription, { isLoading: cancelingSub }] = useCancelSubscriptionMutation();
  const [renewSubscription, { isLoading: renewingSub }] = useRenewSubscriptionMutation();
  const [upgradeSubscription, { isLoading: upgradingSub }] = useUpgradeSubscriptionMutation();
  const [bulkSubscriptionAction, { isLoading: bulkActionLoading }] = useBulkSubscriptionActionMutation();
  const [exportSubscriptions, { isLoading: exportingSubs }] = useExportSubscriptionsMutation();

  const { data: subscriptionPlans = [], isLoading: plansLoading } = useGetSubscriptionPlansQuery();
  const [fetchPlanById] = useLazyGetSubscriptionPlanByIdQuery();
  const [createPlan, { isLoading: creatingPlan }] = useCreateSubscriptionPlanMutation();
  const [updatePlan, { isLoading: updatingPlan }] = useUpdateSubscriptionPlanMutation();
  const [deletePlan, { isLoading: deletingPlan }] = useDeleteSubscriptionPlanMutation();

  const planIdOptions = useMemo(
    () =>
      (Array.isArray(subscriptionPlans) ? subscriptionPlans : []).map((p) => ({
        label: `${p.name} (#${p.id})`,
        value: p.id,
      })),
    [subscriptionPlans],
  );

  const allSubscriptionRows = useMemo(() => {
    const raw = allSubsPayload?.data;
    if (!Array.isArray(raw)) return [];
    return raw.map(mapSubscriptionToRow).filter(Boolean);
  }, [allSubsPayload]);

  const subscriptionRows = useMemo(() => {
    const q = subsSearchText.trim().toLowerCase();
    const serverFiltersStatus = subsListQueryParams.status != null;
    const serverFiltersPlan = subsListQueryParams.plan_id != null;
    const serverFiltersUser = subsListQueryParams.user_id != null;
    return allSubscriptionRows.filter((row) => {
      if (!serverFiltersStatus && subsStatusFilter !== 'all') {
        const statusKey = String(row.subscription?.status || '').toLowerCase();
        const filterKey = subsStatusFilter === 'cancelled' ? 'canceled' : subsStatusFilter;
        if (statusKey !== filterKey) return false;
      }
      if (!serverFiltersPlan && subsPlanFilter !== 'all') {
        const planId = row.subscription?.subscription_plan_id ?? row.subscription?.plan?.id;
        if (String(planId) !== String(subsPlanFilter)) return false;
      }
      if (!q || serverFiltersUser) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        String(row.id).toLowerCase().includes(q) ||
        row.userId.toLowerCase().includes(q)
      );
    });
  }, [allSubscriptionRows, subsSearchText, subsStatusFilter, subsPlanFilter, subsListQueryParams]);

  const paginatedSubscriptionRows = useMemo(() => {
    const start = (subsPage - 1) * subsPageSize;
    return subscriptionRows.slice(start, start + subsPageSize);
  }, [subscriptionRows, subsPage, subsPageSize]);

  useEffect(() => {
    setSubsPage(1);
  }, [subsSearchText, subsStatusFilter, subsPlanFilter, subsDateRange, subsPageSize]);

  const derivedSummaryStats = useMemo(
    () => computeSubscriptionSummaryStats(allSubscriptionRows),
    [allSubscriptionRows],
  );

  const summaryCardsLive = useMemo(
    () =>
      summaryCards.map((item, idx) => {
        if (idx === 0) {
          return {
            ...item,
            value: activeCountLoading ? '—' : activeSubsCount,
          };
        }
        if (idx === 1) return { ...item, value: derivedSummaryStats.newThisMonth };
        if (idx === 2) return { ...item, value: derivedSummaryStats.expiringSoon };
        if (idx === 3) return { ...item, value: derivedSummaryStats.churnedThisMonth };
        return item;
      }),
    [activeSubsCount, activeCountLoading, derivedSummaryStats],
  );

  const subsStatusOptions = useMemo(
    () => [
      { label: 'All Status', value: 'all' },
      { label: 'Active', value: 'active' },
      { label: 'Pending', value: 'pending' },
      { label: 'Canceled', value: 'canceled' },
      { label: 'Expired', value: 'expired' },
      { label: 'Suspended', value: 'suspended' },
    ],
    [],
  );

  const subsPlanFilterOptions = useMemo(
    () => [
      { label: 'All Plans', value: 'all' },
      ...planIdOptions.map((p) => ({ label: p.label, value: String(p.value) })),
    ],
    [planIdOptions],
  );

  const subsRowSelection = useMemo(
    () => ({
      selectedRowKeys: subsSelectedRowKeys,
      onChange: setSubsSelectedRowKeys,
      columnWidth: 48,
    }),
    [subsSelectedRowKeys],
  );

  const handleBulkSubscriptionAction = useCallback(
    async (action) => {
      if (!subsSelectedRowKeys.length) return;
      try {
        const result = await bulkSubscriptionAction({
          action,
          subscription_ids: subsSelectedRowKeys.map((id) => Number(id)),
        }).unwrap();
        message.success(result?.message ?? 'Bulk action completed');
        setSubsSelectedRowKeys([]);
        refetchSubs();
      } catch (e) {
        message.error(e?.data?.message || e?.message || 'Bulk action failed');
      }
    },
    [subsSelectedRowKeys, bulkSubscriptionAction, refetchSubs],
  );

  const handleExportSubscriptions = useCallback(async () => {
    try {
      const { blob, filename } = await exportSubscriptions(subsListQueryParams).unwrap();
      downloadBlob(blob, filename);
      message.success('Subscription list exported');
    } catch (e) {
      message.error(e?.data?.message || e?.message || 'Failed to export subscriptions');
    }
  }, [exportSubscriptions, subsListQueryParams]);

  const handleSubscriptionMenu = useCallback(
    (key, record) => {
      const subId = record.subscription?.id ?? record.id;
      if (key === 'view-details') {
        navigate(`${APP_PREFIX_PATH}/users/${record.userId}/details`);
        return;
      }
      if (key === 'upgrade-downgrade') {
        upgradeForm.resetFields();
        upgradeForm.setFieldsValue({
          subscription_plan_id: record.subscription?.subscription_plan_id ?? undefined,
        });
        setSubsDialog({ type: 'upgrade', record });
        return;
      }
      if (key === 'extend') {
        setSubsDialog({ type: 'extend', record });
        return;
      }
      if (key === 'cancel') {
        Modal.confirm({
          title: 'Cancel this subscription?',
          content: 'The subscription will be canceled on the server.',
          okText: 'Cancel subscription',
          okButtonProps: { danger: true, loading: cancelingSub },
          onOk: async () => {
            await cancelSubscription(subId).unwrap();
            message.success('Subscription canceled');
            refetchSubs();
          },
        });
      }
    },
    [navigate, cancelSubscription, cancelingSub, refetchSubs, upgradeForm],
  );

  const submitUpgradeSubscription = useCallback(async () => {
    try {
      const values = await upgradeForm.validateFields();
      const rid = subsDialog?.record?.subscription?.id ?? subsDialog?.record?.id;
      if (rid == null) return;
      await upgradeSubscription({
        subscriptionId: rid,
        subscription_plan_id: Number(values.subscription_plan_id),
      }).unwrap();
      message.success('Subscription upgraded');
      setSubsDialog(null);
      refetchSubs();
    } catch (e) {
      if (e?.errorFields) return;
      message.error(e?.data?.message || e?.message || 'Upgrade failed');
    }
  }, [upgradeForm, subsDialog, upgradeSubscription, refetchSubs]);

  const submitRenewSubscription = useCallback(async () => {
    try {
      const rid = subsDialog?.record?.subscription?.id ?? subsDialog?.record?.id;
      if (rid == null) return;
      await renewSubscription(rid).unwrap();
      message.success('Subscription renewed');
      setSubsDialog(null);
      refetchSubs();
    } catch (e) {
      message.error(e?.data?.message || e?.message || 'Renew failed');
    }
  }, [subsDialog, renewSubscription, refetchSubs]);

  const subscriptionTableColumns = useMemo(
    () => [
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
        render: (_, record) => (
          <Space>
            <Avatar size={20} style={{ backgroundColor: '#ffd8bf', color: '#d46b08', fontSize: 10 }}>
              {record.avatarInitial}
            </Avatar>
            <Text>{record.name}</Text>
          </Space>
        ),
      },
      { title: 'User ID', dataIndex: 'userId', key: 'userId' },
      { title: 'Email', dataIndex: 'email', key: 'email' },
      { title: 'Plan Type', dataIndex: 'planType', key: 'planType', render: (value) => renderBadge(value) },
      {
        title: 'Start Date',
        dataIndex: 'startDate',
        key: 'startDate',
        render: (value) =>
          value && !Number.isNaN(Date.parse(value))
            ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            : '—',
      },
      {
        title: 'End Date',
        dataIndex: 'endDate',
        key: 'endDate',
        render: (value) =>
          value && !Number.isNaN(Date.parse(value))
            ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            : '—',
      },
      { title: 'Status', dataIndex: 'status', key: 'status', render: (value) => renderBadge(value) },
      { title: 'Amount', dataIndex: 'amount', key: 'amount', render: (value) => `৳ ${value}` },
      {
        title: 'Actions',
        key: 'actions',
        render: (_, record) => <SubscriptionRowActions record={record} onMenuAction={handleSubscriptionMenu} />,
      },
    ],
    [handleSubscriptionMenu],
  );

  const openCreate = useCallback(() => {
    createForm.resetFields();
    createForm.setFieldsValue({
      feature_keys: [],
      visibility: 'public',
    });
    setCreateOpen(true);
  }, [createForm]);

  const submitCreatePlan = useCallback(async () => {
    try {
      const values = await createForm.validateFields();
      await createPlan(buildCreatePlanBody(values)).unwrap();
      message.success('Subscription plan created');
      setCreateOpen(false);
      createForm.resetFields();
    } catch (e) {
      if (e?.errorFields) return;
      message.error(e?.data?.message || e?.message || 'Create failed');
    }
  }, [createForm, createPlan]);

  const openEdit = useCallback(
    async (plan) => {
      try {
        const full = await fetchPlanById(plan.id).unwrap();
        setEditingPlan(full);
        editForm.setFieldsValue(mapPlanToEditFormValues(full));
        setEditOpen(true);
      } catch (e) {
        message.error(e?.data?.message || e?.message || 'Failed to load plan');
      }
    },
    [fetchPlanById, editForm],
  );

  const submitEditPlan = useCallback(async () => {
    if (!editingPlan?.id) return;
    try {
      const values = await editForm.validateFields();
      await updatePlan({ planId: editingPlan.id, ...buildUpdatePlanBody(values) }).unwrap();
      message.success('Plan updated');
      setEditOpen(false);
      setEditingPlan(null);
    } catch (e) {
      if (e?.errorFields) return;
      message.error(e?.data?.message || e?.message || 'Update failed');
    }
  }, [editingPlan, editForm, updatePlan]);

  const openArchive = useCallback((plan) => {
    setArchivingPlan(plan);
    setArchiveOpen(true);
  }, []);

  const confirmArchivePlan = useCallback(async () => {
    if (!archivingPlan?.id) return;
    try {
      await deletePlan(archivingPlan.id).unwrap();
      message.success('Plan deleted');
      setArchiveOpen(false);
      setArchivingPlan(null);
    } catch (e) {
      message.error(e?.data?.message || e?.message || 'Delete failed');
    }
  }, [archivingPlan, deletePlan]);

  const tabItems = useMemo(
    () => [
      {
        key: 'active-subscriptions',
        label: 'Active Subscriptions',
        children: (
          <>
            <Row gutter={[14, 14]} style={{ marginBottom: 14 }}>
              {summaryCardsLive.map((item) => (
                <Col xs={24} sm={12} lg={6} key={item.key}>
                  <Card bordered style={{ borderRadius: theme.radius.card, borderColor: theme.border }}>
                    <Space direction="vertical" size={6}>
                      <Space>
                        <span style={{ color: theme.textSecondary }}>{item.icon}</span>
                        <Title level={2} style={{ margin: 0, color: theme.textPrimary }}>
                          {item.value}
                        </Title>
                      </Space>
                      <Text style={{ color: theme.textSecondary }}>{item.label}</Text>
                    </Space>
                  </Card>
                </Col>
              ))}
            </Row>
            <div className="subscriptions-toolbar">
              <div className="subscriptions-toolbar__search">
                <Input
                  className="subscriptions-toolbar__field--search-input"
                  prefix={<SearchOutlined style={{ color: theme.textSecondary }} />}
                  placeholder="Search by name, email, subscription id.."
                  allowClear
                  value={subsSearchText}
                  onChange={(e) => setSubsSearchText(e.target.value)}
                  style={{ borderRadius: theme.radius.input }}
                />
              </div>
              <div className="subscriptions-toolbar__filters">
                <Select
                  bordered={false}
                  className="subscriptions-toolbar__field subscriptions-toolbar__field--select"
                  style={{ borderRadius: theme.radius.input }}
                  value={subsStatusFilter}
                  onChange={setSubsStatusFilter}
                  options={subsStatusOptions}
                />
                <Select
                  bordered={false}
                  className="subscriptions-toolbar__field subscriptions-toolbar__field--select"
                  style={{ borderRadius: theme.radius.input }}
                  value={subsPlanFilter}
                  onChange={setSubsPlanFilter}
                  options={subsPlanFilterOptions}
                />
                <DatePicker.RangePicker
                  className="subscriptions-toolbar__field subscriptions-toolbar__field--range"
                  placeholder={['Start date', 'End date']}
                  suffixIcon={<CalendarOutlined />}
                  style={{ borderRadius: theme.radius.input }}
                  value={subsDateRange}
                  onChange={setSubsDateRange}
                />
                <div className="subscriptions-toolbar__field subscriptions-toolbar__field--btn">
                  <Button
                    icon={<FileTextOutlined />}
                    style={btnTintGold}
                    loading={exportingSubs}
                    onClick={handleExportSubscriptions}
                  >
                    Export List
                  </Button>
                </div>
              </div>
            </div>
            <div
              className={`subscriptions-table-edge${
                subsSelectedRowKeys.length ? ' subscriptions-table-edge--with-bulk' : ''
              }`}
            >
              {subsSelectedRowKeys.length ? (
                <div className="users-bulk-bar" role="region" aria-label="Bulk subscription actions">
                  <span className="users-bulk-bar__label">
                    {subsSelectedRowKeys.length} subscription
                    {subsSelectedRowKeys.length === 1 ? '' : 's'} selected
                  </span>
                  <div className="users-bulk-bar__actions">
                    <Button
                      className="users-bulk-bar__btn"
                      loading={bulkActionLoading}
                      onClick={() => handleBulkSubscriptionAction('active')}
                    >
                      Activate
                    </Button>
                    <Button
                      className="users-bulk-bar__btn"
                      loading={bulkActionLoading}
                      onClick={() => handleBulkSubscriptionAction('canceled')}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : null}
              <Table
                rowSelection={subsRowSelection}
                columns={subscriptionTableColumns}
                dataSource={paginatedSubscriptionRows}
                loading={subsLoading}
                rowKey="id"
                pagination={false}
                bordered={false}
                size="middle"
                scroll={{ x: 1100 }}
                locale={{ emptyText: subsLoading ? ' ' : undefined }}
              />
            </div>
            <div className="subscriptions-table-footer">
              <div className="subscriptions-table-footer__left">
                <Select
                  value={subsPageSize}
                  style={{ width: 120, borderRadius: theme.radius.input }}
                  options={[10, 15, 25, 50].map((n) => ({
                    value: n,
                    label: `${n} / page`,
                  }))}
                  onChange={(v) => {
                    setSubsPageSize(v);
                    setSubsPage(1);
                  }}
                />
              </div>
              <div className="subscriptions-table-footer__right">
                <Text style={{ color: theme.textSecondary }}>
                  Total {subscriptionRows.length} items
                </Text>
                <Pagination
                  current={subsPage}
                  total={subscriptionRows.length}
                  pageSize={subsPageSize}
                  showSizeChanger={false}
                  onChange={setSubsPage}
                />
              </div>
            </div>
          </>
        ),
      },
      {
        key: 'subscription-plans',
        label: 'Subscription Plans',
        children: (
          <Spin spinning={plansLoading}>
            <Row gutter={[20, 20]}>
              {(Array.isArray(subscriptionPlans) ? subscriptionPlans : []).map((plan) => (
                <Col xs={24} md={12} xl={8} key={plan.id}>
                  <PlanCard plan={plan} onArchive={openArchive} onEdit={openEdit} />
                </Col>
              ))}
            </Row>
          </Spin>
        ),
      },
      {
        key: 'billing-payments',
        label: 'Billing & Payments',
        children: <BillingPaymentsTab />,
      },
    ],
    [
      openArchive,
      openEdit,
      subscriptionTableColumns,
      summaryCardsLive,
      paginatedSubscriptionRows,
      subsLoading,
      subscriptionRows.length,
      subsPage,
      subsPageSize,
      subsSearchText,
      subsStatusFilter,
      subsPlanFilter,
      subsStatusOptions,
      subsPlanFilterOptions,
      subsRowSelection,
      subsSelectedRowKeys,
      handleBulkSubscriptionAction,
      bulkActionLoading,
      handleExportSubscriptions,
      exportingSubs,
      subscriptionPlans,
      plansLoading,
    ],
  );

  return (
    <div style={{ minHeight: '100%', background: theme.pageBg }}>
      <Card
        bordered={false}
        style={{
          borderRadius: theme.radius.card,
          border: `1px solid ${theme.border}`,
          background: theme.background,
        }}
        bodyStyle={{ padding: 24 }}
      >
        <Row justify="space-between" align="top" gutter={[16, 16]} style={{ marginBottom: 8 }}>
          <Col flex="auto">
            <Title level={2} style={{ marginBottom: 4, color: theme.textPrimary }}>
              Subscription Management
            </Title>
            <Text style={{ color: theme.textSecondary, fontSize: 15 }}>Manage subscriptions, plans, and billing</Text>
          </Col>
          {(activeTab === 'subscription-plans' || activeTab === 'billing-payments') && (
            <Col>
              <Button
                type="primary"
                onClick={openCreate}
                style={{
                  borderRadius: theme.radius.button,
                  background: theme.primary,
                  borderColor: theme.primary,
                  height: 40,
                  fontWeight: 600,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = theme.primaryHover;
                  e.currentTarget.style.borderColor = theme.primaryHover;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = theme.primary;
                  e.currentTarget.style.borderColor = theme.primary;
                }}
              >
                + Create New Plan
              </Button>
            </Col>
          )}
        </Row>

        <ConfigProvider theme={{ token: { colorPrimary: theme.primary } }}>
          <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} style={{ marginTop: 8 }} />
        </ConfigProvider>
      </Card>

      <Modal
        {...MODAL_FORM}
        title={
          <div>
            <Title level={4} style={{ margin: 0, color: theme.textPrimary }}>
              Create Subscription Plan
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Update plan details and features
            </Text>
          </div>
        }
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        footer={
          <SubscriptionPlanModalFooter
            onCancel={() => setCreateOpen(false)}
            onConfirm={() => createForm.submit()}
            confirmLabel="Create"
            loading={creatingPlan}
          />
        }
        destroyOnClose
      >
        <Form form={createForm} layout="vertical" onFinish={submitCreatePlan}>
          <SubscriptionPlanFormFields />
        </Form>
      </Modal>

      <Modal
        {...MODAL_FORM}
        title={
          <div>
            <Title level={4} style={{ margin: 0, color: theme.textPrimary }}>
              Edit Subscription Plan
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Update plan details and features
            </Text>
          </div>
        }
        open={editOpen}
        onCancel={() => {
          setEditOpen(false);
          setEditingPlan(null);
        }}
        footer={
          <SubscriptionPlanModalFooter
            onCancel={() => {
              setEditOpen(false);
              setEditingPlan(null);
            }}
            onConfirm={submitEditPlan}
            confirmLabel="Save Changes"
            loading={updatingPlan}
          />
        }
        destroyOnClose
      >
        <Form form={editForm} layout="vertical">
          <SubscriptionPlanFormFields />
        </Form>
      </Modal>

      <Modal
        {...MODAL_ARCHIVE}
        title={
          <span style={{ color: theme.textPrimary }}>
            Archive {archivingPlan ? `${archivingPlan.name}` : ''} Plan
          </span>
        }
        open={archiveOpen}
        onCancel={() => {
          setArchiveOpen(false);
          setArchivingPlan(null);
        }}
        footer={
          <div style={{ display: 'flex', width: '100%', gap: 10, alignItems: 'stretch' }}>
            <Button
              key="cancel"
              type="default"
              onClick={() => setArchiveOpen(false)}
              style={{
                flex: 1,
                minWidth: 0,
                height: 40,
                ...btnTintGold,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 1,
                fontWeight: 600,
                boxShadow: 'none',
              }}
            >
              Cancel
            </Button>
            <Button
              key="ok"
              type="default"
              loading={deletingPlan}
              onClick={confirmArchivePlan}
              style={{
                flex: 1,
                minWidth: 0,
                height: 40,
                ...btnArchiveConfirm,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 1,
                paddingInline: 16,
                boxShadow: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#E84646';
                e.currentTarget.style.borderColor = '#E84646';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#FF4D4F';
                e.currentTarget.style.borderColor = '#FF4D4F';
              }}
            >
              Archive
            </Button>
          </div>
        }
        destroyOnClose
      >
        <Text style={{ color: theme.textSecondary }}>
          Are you sure you want to Archive {archivingPlan ? archivingPlan.name : ''} Plan? This action cannot be undone.
        </Text>
      </Modal>

      <Modal
        {...MODAL_FORM}
        title={
          subsDialog?.type === 'upgrade'
            ? 'Upgrade / Downgrade'
            : subsDialog?.type === 'extend'
              ? 'Renew subscription'
              : ''
        }
        open={!!subsDialog && (subsDialog.type === 'upgrade' || subsDialog.type === 'extend')}
        onCancel={() => setSubsDialog(null)}
        footer={
          subsDialog?.type === 'upgrade'
            ? [
                <Button key="close" onClick={() => setSubsDialog(null)} style={{ ...btnTintNeutral, height: 40 }}>
                  Close
                </Button>,
                <Button
                  key="ok"
                  type="primary"
                  loading={upgradingSub}
                  onClick={submitUpgradeSubscription}
                  style={{ borderRadius: theme.radius.button, background: theme.primary, borderColor: theme.primary }}
                >
                  Apply plan change
                </Button>,
              ]
            : [
                <Button key="close" onClick={() => setSubsDialog(null)} style={{ ...btnTintNeutral, height: 40 }}>
                  Close
                </Button>,
                <Button
                  key="renew"
                  type="primary"
                  loading={renewingSub}
                  onClick={submitRenewSubscription}
                  style={{ borderRadius: theme.radius.button, background: theme.primary, borderColor: theme.primary }}
                >
                  Renew now
                </Button>,
              ]
        }
        destroyOnClose
      >
        {subsDialog?.type === 'upgrade' ? (
          <>
            <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
              Choose the subscription plan to move this user to.
            </Text>
            <Form form={upgradeForm} layout="vertical">
              <Form.Item
                name="subscription_plan_id"
                label="Subscription plan"
                rules={[{ required: true, message: 'Select a plan' }]}
              >
                <Select
                  showSearch
                  placeholder="Select plan"
                  optionFilterProp="label"
                  options={planIdOptions}
                  style={{ width: '100%', borderRadius: theme.radius.input }}
                />
              </Form.Item>
            </Form>
          </>
        ) : subsDialog?.type === 'extend' ? (
          <Text type="secondary">
            {subsDialog?.record?.name
              ? `Renew subscription for ${subsDialog.record.name}? This calls POST /subscriptions/{id}/renew.`
              : 'Renew this subscription?'}
          </Text>
        ) : null}
      </Modal>
    </div>
  );
}

export default Subscriptions;
