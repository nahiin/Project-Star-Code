import React, { useMemo, useState } from 'react';
import { Button, Modal, Pagination, Table } from 'antd';
import { CalendarOutlined, FileTextOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import './activity-log-modal.css';

const PAGE_SIZE = 10;
const MODAL_TABLE_SCROLL_Y = 300;

const DEMO_ACTIONS = [
  { action: 'Completed test: Math Quiz 5', details: 'Test score: 85/100' },
  { action: 'Logged in from mobile device', details: 'Device: iPhone 14' },
  { action: 'Watched course video: Algebra Basics', details: 'Course duration: 2 hours' },
  { action: 'Uploaded assignment: Physics Lab Report', details: 'File size: 2.4 MB' },
  { action: 'Started mock test: Chemistry Chapter 3', details: 'Duration: 45 minutes' },
  { action: 'Updated profile information', details: 'Changed phone number' },
  { action: 'Joined live class: Biology Review', details: 'Duration: 1 hour' },
  { action: 'Downloaded study material', details: 'Subject: Mathematics' },
  { action: 'Completed test: English Grammar', details: 'Test score: 92/100' },
  { action: 'Logged in from web browser', details: 'Device: Chrome on Windows' },
  { action: 'Submitted quiz: History Module 2', details: 'Test score: 78/100' },
  { action: 'Renewed subscription plan', details: 'Plan: Premium' },
  { action: 'Commented on discussion thread', details: 'Topic: Organic Chemistry' },
  { action: 'Reset password', details: 'Via email verification' },
  { action: 'Completed test: Physics Mock Exam', details: 'Test score: 88/100' },
];

const DEMO_ACTIVITY_LOG = Array.from({ length: 25 }, (_, i) => {
  const template = DEMO_ACTIONS[i % DEMO_ACTIONS.length];
  return {
    id: i + 1,
    date: dayjs('2026-03-02').subtract(i, 'day').format('YYYY-MM-DD'),
    action: template.action,
    details: template.details,
  };
});

const DEFAULT_SUMMARY = {
  totalLogins: 245,
  coursesAccessed: 12,
  testsTaken: 45,
};

function mapActivityLogs(user) {
  const logs = user?.activity_logs;
  if (!Array.isArray(logs) || !logs.length) return null;
  return logs.map((log) => ({
    id: log.id,
    date: log.created_at,
    action: log.type ? String(log.type).replace(/_/g, ' ') : log.description ?? '—',
    details: log.description ?? '',
  }));
}

export function ActivityLogModal({ open, onClose, user, summary = DEFAULT_SUMMARY }) {
  const [page, setPage] = useState(1);

  const activityRows = useMemo(() => {
    const fromApi = mapActivityLogs(user);
    return fromApi ?? DEMO_ACTIVITY_LOG;
  }, [user]);

  const total = activityRows.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const pagedRows = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return activityRows.slice(start, start + PAGE_SIZE);
  }, [activityRows, currentPage]);

  const rangeLabel = useMemo(() => {
    if (total === 0) return 'Showing 0 entries';
    const start = (currentPage - 1) * PAGE_SIZE + 1;
    const end = Math.min(currentPage * PAGE_SIZE, total);
    return `Showing ${start}-${end} of ${total} entries`;
  }, [currentPage, total]);

  const handleClose = () => {
    setPage(1);
    onClose();
  };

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
          {dayjs(v).format('MMM DD, YYYY')}
        </span>
      ),
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      width: '42%',
      align: 'left',
      render: (v) => <span className="ud-modal__cell-text--strong">{v}</span>,
    },
    {
      title: 'Details',
      dataIndex: 'details',
      key: 'details',
      width: '36%',
      align: 'left',
      render: (v) => <span className="ud-modal__cell-text--muted">{v}</span>,
    },
  ];

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      width={920}
      centered
      destroyOnClose
      className="activity-log-modal-wrap ud-modal-wrap"
      styles={{
        content: {
          padding: 0,
          borderRadius: 16,
          overflow: 'hidden',
          background: '#ffffff',
        },
        body: { padding: 0, background: '#ffffff', borderRadius: 16, overflow: 'hidden' },
      }}
      afterClose={() => setPage(1)}
    >
      <div className="ud-modal activity-log-modal">
        <div className="ud-modal__header">
          <h4 className="ud-modal__title">Activity Log</h4>
          <span className="ud-modal__subtitle">Complete activity log of the user</span>
        </div>
        <div className="ud-modal__rule" role="separator" aria-hidden="true" />

        <div className="ud-modal__body">
          <div className="ud-modal__summary">
            <div className="ud-modal__summary-card">
              <span className="ud-modal__summary-label">Total Logins</span>
              <span className="ud-modal__summary-value">{summary.totalLogins}</span>
            </div>
            <div className="ud-modal__summary-card">
              <span className="ud-modal__summary-label">Courses Accessed</span>
              <span className="ud-modal__summary-value">{summary.coursesAccessed}</span>
            </div>
            <div className="ud-modal__summary-card">
              <span className="ud-modal__summary-label">Tests Taken</span>
              <span className="ud-modal__summary-value">{summary.testsTaken}</span>
            </div>
          </div>

          <div className="ud-modal__table-box ud-modal__table-box--scroll ud-modal__table-box--table-only">
            <Table
              columns={columns}
              dataSource={pagedRows}
              rowKey="id"
              pagination={false}
              size="middle"
              bordered={false}
              tableLayout="fixed"
              scroll={{ y: MODAL_TABLE_SCROLL_Y, x: 'max-content' }}
            />
          </div>

          <div className="ud-modal__pagination ud-modal__pagination--standalone">
            <span className="ud-modal__pagination-text">{rangeLabel}</span>
            <Pagination
              current={currentPage}
              total={total}
              pageSize={PAGE_SIZE}
              showSizeChanger={false}
              onChange={setPage}
            />
          </div>
        </div>

        <div className="ud-modal__footer">
          <button type="button" className="ud-modal__export" onClick={() => {}}>
            <FileTextOutlined />
            Export to CSV
          </button>
          <Button type="primary" className="ud-modal__close" onClick={handleClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default ActivityLogModal;
