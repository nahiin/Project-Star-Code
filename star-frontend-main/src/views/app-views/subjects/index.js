import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import {
  Table,
  Button,
  Input,
  Select,
  Tabs,
  Dropdown,
  Pagination,
  Space,
} from 'antd';
import {
  UploadOutlined,
  SearchOutlined,
  EyeOutlined,
  MoreOutlined,
  StarFilled,
  EditOutlined,
  DeleteOutlined,
  StopOutlined,
  LinkOutlined,
  DownOutlined,
} from '@ant-design/icons';
import './ContentManagement.css';
import ClassCurriculumView from './ClassCurriculumView';

function TextFilterDropdown({ label, menuItems, active, selectedKeys }) {
  return (
    <Dropdown
      menu={{
        items: menuItems,
        selectable: true,
        selectedKeys: selectedKeys?.length ? selectedKeys : [],
      }}
      trigger={['click']}
      placement="bottomRight"
      overlayClassName="cm-filter-dropdown"
    >
      <button
        type="button"
        className={`cm-filter-trigger${active ? ' cm-filter-trigger--active' : ''}`}
      >
        <span>{label}</span>
        <DownOutlined className="cm-filter-trigger__icon" />
      </button>
    </Dropdown>
  );
}

const TAB_KEYS = ['all', '6', '7', '8', '9', '10', '11', '12'];

const TITLE_PAIRS = [
  ['Introduction to Algebra', 'Chapter 1'],
  ['Poetry of Kazi Nazrul Islam', 'Section B'],
  ['The Renaissance Period', 'Unit 2'],
  ['Photosynthesis Basics', 'Lab 3'],
  ['Fractions & Decimals', 'Part 1'],
  ['Shakespeare Introduction', 'Act I'],
  ['Bangla Grammar', 'Lesson 4'],
  ['World War II Overview', 'Episode 2'],
  ['Periodic Table', 'Chapter 5'],
  ['Geometry Fundamentals', 'Unit 1'],
  ['Cell Division', 'Chapter 3'],
  ['Creative Writing Workshop', 'Week 2'],
];

const SUBJECTS = ['Math', 'English', 'Bangla', 'Science', 'History', 'Physics', 'Chemistry'];

function generateRows(count = 85) {
  const accesses = ['basic', 'free', 'premium'];
  const rows = [];
  for (let i = 0; i < count; i += 1) {
    const pair = TITLE_PAIRS[i % TITLE_PAIRS.length];
    const classNum = 6 + (i % 7);
    rows.push({
      id: i + 1,
      title: pair[0],
      subtitle: pair[1],
      subject: SUBJECTS[i % SUBJECTS.length],
      class: classNum,
      type: 'Video',
      access: accesses[i % 3],
      views: 800 + ((i * 17) % 4800),
      rating: Number((4 + (i % 10) / 10).toFixed(1)),
      status: i % 8 === 0 ? 'draft' : 'published',
    });
  }
  return rows;
}

const ALL_ROWS = generateRows(85);

function AccessBadge({ access }) {
  if (access === 'basic') return <span className="cm-badge-basic">Basic</span>;
  if (access === 'premium') return <span className="cm-badge-premium">Premium</span>;
  return <span className="cm-badge-free">Free</span>;
}

function StatusBadge({ status }) {
  if (status === 'draft') return <span className="cm-badge-draft">Draft</span>;
  return <span className="cm-badge-published">Published</span>;
}

const UPLOAD_CONTENT_PATH = `${APP_PREFIX_PATH}/subjects/upload`;

export default function Subjects() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('6');
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState(undefined);
  const [typeFilter, setTypeFilter] = useState(undefined);
  const [statusFilter, setStatusFilter] = useState(undefined);
  const [accessFilter, setAccessFilter] = useState(undefined);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [goTo, setGoTo] = useState('');
  const [openDropdownId, setOpenDropdownId] = useState(null);

  const filteredRows = useMemo(() => {
    let list = ALL_ROWS;
    if (activeTab !== 'all') {
      const c = Number(activeTab);
      list = list.filter((r) => r.class === c);
    }
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.subtitle.toLowerCase().includes(q) ||
          r.subject.toLowerCase().includes(q),
      );
    }
    if (classFilter != null && classFilter !== '') {
      list = list.filter((r) => r.class === Number(classFilter));
    }
    if (typeFilter != null && typeFilter !== '') {
      list = list.filter((r) => r.type === typeFilter);
    }
    if (statusFilter != null && statusFilter !== '') {
      list = list.filter((r) => r.status === statusFilter);
    }
    if (accessFilter != null && accessFilter !== '') {
      list = list.filter((r) => r.access === accessFilter);
    }
    return list;
  }, [activeTab, search, classFilter, typeFilter, statusFilter, accessFilter]);

  const pagedRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, page, pageSize]);

  const maxPage = Math.max(1, Math.ceil(filteredRows.length / pageSize) || 1);
  useEffect(() => {
    if (page > maxPage) setPage(maxPage);
  }, [page, maxPage]);

  const stats = useMemo(
    () => ({
      total: 1011,
      published: 956,
      draft: 45,
      views: '125K',
    }),
    [],
  );

  const tabItems = useMemo(
    () =>
      TAB_KEYS.map((k) => ({
        key: k,
        label: k === 'all' ? 'All Class' : `Class ${k}`,
      })),
    [],
  );

  const classMenuItems = useMemo(
    () => [
      ...[6, 7, 8, 9, 10, 11, 12].map((n) => ({
        key: `c-${n}`,
        label: `Class ${n}`,
        onClick: () => {
          setClassFilter(String(n));
          setPage(1);
        },
      })),
      { type: 'divider' },
      {
        key: 'c-clear',
        label: 'Clear',
        onClick: () => {
          setClassFilter(undefined);
          setPage(1);
        },
      },
    ],
    [],
  );

  const typeMenuItems = useMemo(
    () => [
      {
        key: 't-video',
        label: 'Video',
        onClick: () => {
          setTypeFilter('Video');
          setPage(1);
        },
      },
      { type: 'divider' },
      {
        key: 't-clear',
        label: 'Clear',
        onClick: () => {
          setTypeFilter(undefined);
          setPage(1);
        },
      },
    ],
    [],
  );

  const statusMenuItems = useMemo(
    () => [
      {
        key: 's-pub',
        label: 'Published',
        onClick: () => {
          setStatusFilter('published');
          setPage(1);
        },
      },
      {
        key: 's-draft',
        label: 'Draft',
        onClick: () => {
          setStatusFilter('draft');
          setPage(1);
        },
      },
      { type: 'divider' },
      {
        key: 's-clear',
        label: 'Clear',
        onClick: () => {
          setStatusFilter(undefined);
          setPage(1);
        },
      },
    ],
    [],
  );

  const accessMenuItems = useMemo(
    () => [
      {
        key: 'a-basic',
        label: 'Basic',
        onClick: () => {
          setAccessFilter('basic');
          setPage(1);
        },
      },
      {
        key: 'a-free',
        label: 'Free',
        onClick: () => {
          setAccessFilter('free');
          setPage(1);
        },
      },
      {
        key: 'a-premium',
        label: 'Premium',
        onClick: () => {
          setAccessFilter('premium');
          setPage(1);
        },
      },
      { type: 'divider' },
      {
        key: 'a-clear',
        label: 'Clear',
        onClick: () => {
          setAccessFilter(undefined);
          setPage(1);
        },
      },
    ],
    [],
  );

  const buildRowMenu = useCallback((record) => {
    const isDraft = record.status === 'draft';
    return {
      items: [
        {
          key: 'edit',
          icon: <EditOutlined />,
          label: 'Edit Content',
        },
        {
          key: 'delete',
          icon: <DeleteOutlined />,
          label: 'Delete Content',
          danger: true,
        },
        isDraft
          ? {
              key: 'publish',
              icon: <LinkOutlined />,
              label: 'Publish',
            }
          : {
              key: 'draft',
              icon: <StopOutlined />,
              label: 'Move to Draft',
            },
      ],
    };
  }, []);

  const columns = [
    {
      title: 'Title',
      key: 'title',
      width: 260,
      render: (_, row) => (
        <div>
          <div className="cm-cell-title">{row.title}</div>
          <div className="cm-cell-sub">{row.subtitle}</div>
        </div>
      ),
    },
    {
      title: 'Subject',
      dataIndex: 'subject',
      key: 'subject',
      width: 110,
    },
    {
      title: (
        <span>
          Class{' '}
          <span style={{ color: '#bfbfbf', fontSize: 11 }} aria-hidden>
            ⇅
          </span>
        </span>
      ),
      dataIndex: 'class',
      key: 'class',
      width: 88,
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (t) => (
        <span className="cm-pill cm-pill-video">{t}</span>
      ),
    },
    {
      title: 'Access',
      dataIndex: 'access',
      key: 'access',
      width: 110,
      render: (a) => <AccessBadge access={a} />,
    },
    {
      title: (
        <span>
          Views{' '}
          <span style={{ color: '#bfbfbf', fontSize: 11 }} aria-hidden>
            ⇅
          </span>
        </span>
      ),
      dataIndex: 'views',
      key: 'views',
      width: 100,
    },
    {
      title: 'Rating',
      dataIndex: 'rating',
      key: 'rating',
      width: 96,
      render: (r) => (
        <span className="cm-rating">
          <StarFilled className="cm-rating-star" />
          {r}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 118,
      render: (s) => <StatusBadge status={s} />,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <div className="cm-actions">
          <Button
            type="text"
            className="cm-action-btn"
            icon={<EyeOutlined />}
            aria-label="View"
          />
          <Dropdown
            menu={buildRowMenu(record)}
            trigger={['click']}
            placement="bottomRight"
            overlayClassName="cm-dropdown-menu"
            onOpenChange={(open) => setOpenDropdownId(open ? record.id : null)}
          >
            <Button
              type="text"
              className={`cm-action-btn cm-action-more${openDropdownId === record.id ? ' cm-active' : ''}`}
              icon={<MoreOutlined style={{ fontSize: 18 }} />}
              aria-label="More actions"
            />
          </Dropdown>
        </div>
      ),
    },
  ];

  return (
    <div className="cm-page">
      <div className="cm-page-inner">
        <div className="cm-top-row">
          <h1 className="cm-title">Content Management</h1>
          <Button
            type="primary"
            icon={<UploadOutlined />}
            className="cm-upload-btn"
            onClick={() => navigate(UPLOAD_CONTENT_PATH)}
          >
            Upload
          </Button>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={(k) => {
            setActiveTab(k);
            setPage(1);
          }}
          items={tabItems}
          className="cm-tabs"
        />

        {activeTab !== 'all' ? (
          <ClassCurriculumView classNum={Number(activeTab)} />
        ) : (
          <>
        <div className="cm-stats-row">
          <div className="cm-stat-card">
            <div className="cm-stat-label">Total Content</div>
            <div className="cm-stat-value">{stats.total.toLocaleString()}</div>
          </div>
          <div className="cm-stat-card">
            <div className="cm-stat-label">Published</div>
            <div className="cm-stat-value">{stats.published.toLocaleString()}</div>
          </div>
          <div className="cm-stat-card">
            <div className="cm-stat-label">Draft</div>
            <div className="cm-stat-value">{stats.draft}</div>
          </div>
          <div className="cm-stat-card">
            <div className="cm-stat-label">Total Views</div>
            <div className="cm-stat-value">{stats.views}</div>
          </div>
        </div>

        <div className="cm-toolbar">
          <Input
            className="cm-search"
            allowClear
            size="middle"
            placeholder="Search by name, email, subscription id.."
            prefix={<SearchOutlined style={{ color: '#bfbfbf', fontSize: 14 }} />}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <div className="cm-filters">
            <TextFilterDropdown
              label="Class"
              active={classFilter != null && classFilter !== ''}
              selectedKeys={classFilter ? [`c-${classFilter}`] : []}
              menuItems={classMenuItems}
            />
            <TextFilterDropdown
              label="Type"
              active={typeFilter != null && typeFilter !== ''}
              selectedKeys={typeFilter ? ['t-video'] : []}
              menuItems={typeMenuItems}
            />
            <TextFilterDropdown
              label="Status"
              active={statusFilter != null && statusFilter !== ''}
              selectedKeys={
                statusFilter === 'published' ? ['s-pub'] : statusFilter === 'draft' ? ['s-draft'] : []
              }
              menuItems={statusMenuItems}
            />
            <TextFilterDropdown
              label="Access"
              active={accessFilter != null && accessFilter !== ''}
              selectedKeys={
                accessFilter === 'basic'
                  ? ['a-basic']
                  : accessFilter === 'free'
                    ? ['a-free']
                    : accessFilter === 'premium'
                      ? ['a-premium']
                      : []
              }
              menuItems={accessMenuItems}
            />
          </div>
        </div>

        <div className="cm-table-wrap">
          <Table
            rowKey="id"
            columns={columns}
            dataSource={pagedRows}
            pagination={false}
            scroll={{ x: 1100 }}
          />
        </div>

        <div className="cm-pagination-bar">
          <Space size="middle" wrap>
            <Select
              value={pageSize}
              onChange={(v) => {
                setPageSize(v);
                setPage(1);
              }}
              style={{ width: 100 }}
              options={[
                { value: 10, label: '10 / page' },
                { value: 20, label: '20 / page' },
                { value: 50, label: '50 / page' },
              ]}
            />
            <span style={{ color: '#595959', fontSize: 14 }}>
              Go to
              <Input
                className="cm-go-input"
                size="small"
                value={goTo}
                onChange={(e) => setGoTo(e.target.value.replace(/\D/g, ''))}
                onPressEnter={() => {
                  const n = Number(goTo);
                  if (n >= 1 && n <= Math.ceil(filteredRows.length / pageSize)) setPage(n);
                }}
              />
            </span>
          </Space>
          <Space size="middle" align="center" wrap>
            <span style={{ color: '#595959', fontSize: 14 }}>
              Total {filteredRows.length} items
            </span>
            <Pagination
              current={page}
              pageSize={pageSize}
              total={filteredRows.length}
              onChange={(p) => setPage(p)}
              showSizeChanger={false}
            />
          </Space>
        </div>
          </>
        )}
      </div>
    </div>
  );
}
