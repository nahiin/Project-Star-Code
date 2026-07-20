import React, { useMemo } from 'react';
import { Button, Modal, Spin, Table } from 'antd';
import { CalendarOutlined, FileTextOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import './subscription-history-modal.css';

const MODAL_TABLE_SCROLL_Y = 300;

function planPillClass(key) {
  if (key === 'premium') return 'ud-pill ud-pill--plan-premium';
  if (key === 'basic') return 'ud-pill ud-pill--plan-basic';
  return 'ud-pill ud-pill--plan-free';
}

function statusPillClass(key) {
  if (key === 'refunded') return 'ud-pill ud-pill--status-refunded';
  if (key === 'failed' || key === 'pending') return 'ud-pill ud-pill--status-refunded';
  return 'ud-pill ud-pill--status-paid';
}

function formatAmount(amount, currency = 'BDT') {
  const num = Number(amount);
  if (Number.isNaN(num)) return '—';
  const symbol = currency === 'BDT' ? '৳' : currency;
  return `${symbol}${num.toLocaleString('en-US')}`;
}

function formatStatusLabel(status) {
  if (!status) return '—';
  return String(status).replace(/\b\w/g, (c) => c.toUpperCase());
}

function buildSubscriptionHistoryRows(user) {
  const subs = user?.subscriptions;
  if (!Array.isArray(subs) || !subs.length) return [];

  const rows = [];
  subs.forEach((sub) => {
    const planName = sub.plan?.name ?? '—';
    const planKey = String(sub.plan?.slug ?? sub.plan?.name ?? 'free').toLowerCase();
    const invoices = Array.isArray(sub.invoices) ? sub.invoices : [];

    if (invoices.length) {
      invoices.forEach((inv) => {
        rows.push({
          id: inv.id ?? `${sub.id}-${inv.invoice_number}`,
          date: inv.paid_date ?? inv.issued_date ?? sub.started_at,
          plan: planName,
          planKey,
          amount: Number(inv.total) || Number(inv.amount) || 0,
          currency: inv.currency ?? sub.plan?.currency ?? 'BDT',
          method: sub.payment_method ?? '—',
          status: formatStatusLabel(inv.status),
          statusKey: String(inv.status || '').toLowerCase(),
        });
      });
    } else {
      rows.push({
        id: `sub-${sub.id}`,
        date: sub.started_at,
        plan: planName,
        planKey,
        amount: Number(sub.amount_paid) || Number(sub.plan?.price) || 0,
        currency: sub.plan?.currency ?? 'BDT',
        method: sub.payment_method ?? '—',
        status: formatStatusLabel(sub.status),
        statusKey: String(sub.status || '').toLowerCase(),
      });
    }
  });

  return rows.sort((a, b) => {
    const aDate = a.date ? dayjs(a.date).valueOf() : 0;
    const bDate = b.date ? dayjs(b.date).valueOf() : 0;
    return bDate - aDate;
  });
}

export function SubscriptionHistoryModal({ open, onClose, user }) {
  const rows = useMemo(() => buildSubscriptionHistoryRows(user), [user]);

  const summary = useMemo(() => {
    const paidTotal = rows.reduce((sum, row) => {
      if (row.statusKey === 'refunded' || row.statusKey === 'failed') return sum;
      return sum + row.amount;
    }, 0);
    const subs = user?.subscriptions;
    const activeSince = user?.created_at
      ? dayjs(user.created_at).format('MMM YYYY')
      : Array.isArray(subs) && subs.length && subs[subs.length - 1]?.started_at
        ? dayjs(subs[subs.length - 1].started_at).format('MMM YYYY')
        : '—';
    return {
      totalSpent: formatAmount(paidTotal),
      subscriptionCount: Array.isArray(subs) ? subs.length : rows.length,
      activeSince,
    };
  }, [rows, user]);

  const columns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: '22%',
      align: 'left',
      render: (v) => (
        <span className="ud-modal__date">
          <CalendarOutlined className="ud-modal__date-icon" />
          {v ? dayjs(v).format('MMM D, YYYY') : '—'}
        </span>
      ),
    },
    {
      title: 'Plan',
      dataIndex: 'plan',
      key: 'plan',
      width: '16%',
      align: 'left',
      render: (v, record) => <span className={planPillClass(record.planKey)}>{v}</span>,
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: '16%',
      align: 'left',
      render: (v, record) => (
        <span className="ud-modal__cell-text--strong">{formatAmount(v, record.currency)}</span>
      ),
    },
    {
      title: 'Method',
      dataIndex: 'method',
      key: 'method',
      width: '24%',
      align: 'left',
      render: (v) => <span className="ud-modal__cell-text">{v}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: '14%',
      align: 'left',
      render: (v, record) => <span className={statusPillClass(record.statusKey)}>{v}</span>,
    },
  ];

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={920}
      centered
      destroyOnClose={false}
      className="sub-history-modal-wrap ud-modal-wrap"
      styles={{
        content: {
          padding: 0,
          borderRadius: 16,
          overflow: 'hidden',
          background: '#ffffff',
        },
        body: { padding: 0, background: '#ffffff', borderRadius: 16, overflow: 'hidden' },
      }}
    >
      <div className="ud-modal sub-history-modal">
        <div className="ud-modal__header">
          <h4 className="ud-modal__title">Subscription History</h4>
          <span className="ud-modal__subtitle">Complete subscription and payment history</span>
        </div>
        <div className="ud-modal__rule" role="separator" aria-hidden="true" />

        <div className="ud-modal__body">
          <div className="ud-modal__summary">
            <div className="ud-modal__summary-card">
              <span className="ud-modal__summary-label">Total Spent</span>
              <span className="ud-modal__summary-value">{summary.totalSpent}</span>
            </div>
            <div className="ud-modal__summary-card">
              <span className="ud-modal__summary-label">Subscriptions</span>
              <span className="ud-modal__summary-value">{summary.subscriptionCount}</span>
            </div>
            <div className="ud-modal__summary-card">
              <span className="ud-modal__summary-label">Active Since</span>
              <span className="ud-modal__summary-value">{summary.activeSince}</span>
            </div>
          </div>

          <div className="ud-modal__table-box ud-modal__table-box--scroll ud-modal__table-box--table-only">
            <Spin spinning={!user && open}>
              <Table
                columns={columns}
                dataSource={rows}
                rowKey="id"
                pagination={false}
                size="middle"
                bordered={false}
                tableLayout="fixed"
                scroll={{ y: MODAL_TABLE_SCROLL_Y, x: 'max-content' }}
                locale={{ emptyText: 'No subscription history' }}
              />
            </Spin>
          </div>
        </div>

        <div className="ud-modal__footer">
          <button type="button" className="ud-modal__export" onClick={() => {}}>
            <FileTextOutlined />
            Export to CSV
          </button>
          <Button type="primary" className="ud-modal__close" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default SubscriptionHistoryModal;
