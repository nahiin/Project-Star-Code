import React, { useMemo, useState, useEffect } from 'react';
import { Row, Col, Card, Typography, Space, Spin } from 'antd';
import {
  UserOutlined,
  UploadOutlined,
  FileAddOutlined,
  TeamOutlined,
  CreditCardOutlined,
  BarChartOutlined,
  FilterOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import { useGetDashboardQuery } from 'store/api/dashboardApi';
import { AnalyticsOverviewView } from 'views/app-views/analytics/AnalyticsOverviewView';
import './dashboard.css';

const { Title, Text } = Typography;

const DASHBOARD_CARD_SURFACE = {
  borderRadius: 14,
  border: '1px solid #0000000F',
  boxShadow: 'none',
};

const FALLBACK_GREETING = {
  title: 'Good Evening!',
  date: 'Sunday, March 1, 2026',
  status_title: 'Everything looks great!',
  status_message: 'You have full access to all premium features and settings.',
  last_login: '21st Feb, 11:30 PM',
};

const quickActions = [
  { key: 'create-user', label: 'Create User', icon: <UserOutlined /> },
  { key: 'upload-content', label: 'Upload Content', icon: <UploadOutlined /> },
  { key: 'create-test', label: 'Create Test', icon: <FileAddOutlined /> },
  { key: 'create-circle', label: 'Create Circle', icon: <TeamOutlined /> },
  { key: 'manage-plans', label: 'Manage Plans', icon: <CreditCardOutlined /> },
  { key: 'view-analytics', label: 'View Analytics', icon: <BarChartOutlined /> },
];

const FALLBACK_ACTIVITY_FILTERS = ['All', 'Uploads', 'Tests', 'Users', 'System'];

const FALLBACK_ACTIVITIES = [
  { id: 1, type: 'Uploads', text: 'Sarah Ahmed uploaded video "Algebra Basics"', time: '2 mins ago', icon: 'user' },
  { id: 2, type: 'Tests', text: 'Admin User created new test "Physics Chapter 5 Quiz"', time: '15 mins ago', icon: 'file-add' },
  { id: 3, type: 'Users', text: 'John Mentor scheduled live class for tomorrow', time: '1 hour ago', icon: 'team' },
  { id: 4, type: 'Tests', text: '45 students completed "Chemistry Mock Test"', time: '2 hours ago', icon: 'bar-chart' },
];

function normalizeFilters(filters) {
  if (!Array.isArray(filters) || filters.length === 0) return FALLBACK_ACTIVITY_FILTERS;
  return filters.map((f, i) => {
    if (typeof f === 'string') return f;
    return f.label || f.name || f.title || `Filter ${i + 1}`;
  });
}

function normalizeActivityItems(items) {
  if (!Array.isArray(items) || items.length === 0) return FALLBACK_ACTIVITIES;
  return items.map((raw, idx) => ({
    id: raw.id ?? idx,
    type: raw.type ?? raw.category ?? raw.filter ?? '',
    text: raw.text ?? raw.message ?? raw.description ?? raw.title ?? '',
    time: raw.time ?? raw.relative_time ?? raw.created_at ?? raw.when ?? '',
    icon: raw.icon,
  }));
}

function activityIconFromApi(iconHint) {
  const key = (iconHint || '').toString().toLowerCase().replace(/_/g, '-');
  if (key === 'user' || key === 'users') return <UserOutlined />;
  if (key === 'file-add' || key === 'fileadd' || key.includes('file')) return <FileAddOutlined />;
  if (key === 'team') return <TeamOutlined />;
  if (key === 'bar-chart' || key === 'barchart' || key.includes('bar')) return <BarChartOutlined />;
  if (key === 'appstore') return <AppstoreOutlined />;
  if (key.includes('upload')) return <UploadOutlined />;
  return <UserOutlined />;
}

export function DefaultDashboard() {
  const { data: dashboard, isLoading, isFetching } = useGetDashboardQuery();
  const [activityFilter, setActivityFilter] = useState('All');

  const greeting = dashboard?.greeting ?? FALLBACK_GREETING;

  const recentBlock = dashboard?.recent_activity;
  const activityFilters = useMemo(() => normalizeFilters(recentBlock?.filters), [recentBlock?.filters]);
  const recentActivities = useMemo(() => normalizeActivityItems(recentBlock?.items), [recentBlock?.items]);

  useEffect(() => {
    if (!activityFilters.length) return;
    if (activityFilter === 'All') return;
    if (!activityFilters.includes(activityFilter)) {
      setActivityFilter(activityFilters[0] ?? 'All');
    }
  }, [activityFilters, activityFilter]);

  const filteredActivities = useMemo(() => {
    if (!activityFilter || activityFilter === 'All') return recentActivities;
    return recentActivities.filter((row) => row.type === activityFilter);
  }, [recentActivities, activityFilter]);

  const activityTitle = recentBlock?.title || 'Recent Activity';
  const activitySubtitle =
    recentBlock?.subtitle || 'Timeline showing last 10-15 actions on the platform';

  const spinning = isLoading || isFetching;

  return (
    <div style={{ padding: 24, minHeight: '100%' }}>
      <Spin spinning={spinning}>
        <section className="dashboard-greeting-banner" aria-label="Dashboard greeting">
          <Row justify="space-between" align="middle" gutter={[12, 12]}>
            <Col>
              <Title level={3} style={{ margin: 0, color: '#8f681d', fontSize: 30 }}>
                {greeting.title}{' '}
                <span role="img" aria-label="wave">
                  👋
                </span>
              </Title>
              <Text style={{ color: '#8e7b50', fontSize: 16 }}>{greeting.date}</Text>
            </Col>
            <Col style={{ textAlign: 'right' }}>
              <Text strong style={{ display: 'block', color: '#8f681d', fontSize: 16 }}>
                {greeting.status_title}
              </Text>
              <Text style={{ display: 'block', color: '#8e7b50' }}>{greeting.status_message}</Text>
              <Text style={{ display: 'block', color: '#8e7b50' }}>Last Login: {greeting.last_login}</Text>
            </Col>
          </Row>
        </section>
      </Spin>

      <AnalyticsOverviewView showPageHeader={false} />

      <Card bordered={false} style={{ ...DASHBOARD_CARD_SURFACE, marginTop: 16 }}>
        <Title level={3} style={{ marginTop: 0, marginBottom: 14 }}>
          Quick Actions
        </Title>
        <Row gutter={[16, 16]}>
          {quickActions.map((action) => (
            <Col xs={24} sm={12} md={8} lg={4} key={action.key}>
              <a
                href="/#"
                onClick={(e) => e.preventDefault()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 0',
                  color: '#1f1f1f',
                  textDecoration: 'none',
                }}
              >
                <Space>
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 8,
                      display: 'grid',
                      placeItems: 'center',
                      background: '#f6f6f6',
                      color: '#717171',
                    }}
                  >
                    {action.icon}
                  </span>
                  <Text style={{ fontSize: 14 }}>{action.label}</Text>
                </Space>
              </a>
            </Col>
          ))}
        </Row>
      </Card>

      <Card bordered={false} style={{ ...DASHBOARD_CARD_SURFACE, marginTop: 16 }}>
        <Row justify="space-between" align="middle" style={{ marginBottom: 2 }}>
          <Col>
            <Title level={3} style={{ margin: 0 }}>
              {activityTitle}
            </Title>
            <Text style={{ color: '#8c8c8c' }}>{activitySubtitle}</Text>
          </Col>
          <Col>
            <button
              type="button"
              onClick={() => setActivityFilter('All')}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                color: '#d09c2f',
                fontWeight: 600,
                font: 'inherit',
              }}
            >
              View All
            </button>
          </Col>
        </Row>

        <div style={{ marginTop: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Text style={{ color: '#444' }}>
            <FilterOutlined /> Filter by:
          </Text>
          {activityFilters.map((filter, idx) => {
            const selected = activityFilter === filter;
            return (
              <button
                key={`activity-filter-${idx}-${filter}`}
                type="button"
                onClick={() => setActivityFilter(filter)}
                aria-pressed={selected}
                style={{
                  fontSize: 12,
                  padding: '3px 10px',
                  borderRadius: 999,
                  background: selected ? '#d9a62d' : '#f3f6f9',
                  color: selected ? '#fff' : '#586471',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {filter}
              </button>
            );
          })}
        </div>

        <div>
          {filteredActivities.length === 0 ? (
            <Text type="secondary" style={{ display: 'block', padding: '16px 2px' }}>
              No activity for this filter.
            </Text>
          ) : (
            filteredActivities.map((item, index) => (
              <Row
                key={item.id}
                align="middle"
                gutter={[10, 0]}
                style={{
                  padding: '10px 2px',
                  borderTop: index === 0 ? '1px solid #f1f1f1' : 'none',
                  borderBottom: '1px solid #f6f6f6',
                }}
              >
                <Col>
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: '#d7d7d7',
                      display: 'grid',
                      placeItems: 'center',
                      color: '#fff',
                      fontSize: 13,
                    }}
                  >
                    {activityIconFromApi(item.icon)}
                  </span>
                </Col>
                <Col flex="auto">
                  <Text style={{ display: 'block', color: '#222', fontWeight: 600 }}>{item.text}</Text>
                  <Text style={{ color: '#777' }}>{item.time}</Text>
                </Col>
              </Row>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

export default DefaultDashboard;
