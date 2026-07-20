import React, { useMemo } from 'react';
import { Row, Col, Card, Typography, Space, Spin } from 'antd';
import {
  UserOutlined,
  AppstoreOutlined,
  LineChartOutlined,
  RiseOutlined,
  TeamOutlined,
  FileTextOutlined,
  CreditCardOutlined,
} from '@ant-design/icons';
import ApexChart from 'react-apexcharts';
import {
  useGetAnalyticsOverviewQuery,
  useGetAnalyticsRevenueQuery,
  useGetAnalyticsSubscriptionsQuery,
  useGetAnalyticsUsersQuery,
  useGetAnalyticsInvoicesQuery,
} from 'store/api/analyticsApi';
import {
  buildOverviewMetrics,
  normalizeSubscriptionDistribution,
  normalizeRevenueChart,
  normalizeUserGrowthChart,
  buildInvoiceMetrics,
} from 'services/analyticsService';
import '../dashboards/default/dashboard.css';

const { Title, Text } = Typography;

const CARD_SURFACE = {
  borderRadius: 14,
  border: '1px solid #0000000F',
  boxShadow: 'none',
};

const METRIC_ICONS = {
  users: UserOutlined,
  active_users: TeamOutlined,
  subscriptions: AppstoreOutlined,
  revenue: LineChartOutlined,
};

const INVOICE_ICONS = {
  total_invoices: FileTextOutlined,
  invoice_revenue: LineChartOutlined,
  pending: CreditCardOutlined,
  refunded: RiseOutlined,
};

const PIE_LABEL_POSITIONS = [
  { top: 18, right: 44 },
  { bottom: 44, left: 6 },
  { bottom: 20, left: 198 },
  { top: 36, left: 116 },
];

const pieChartOptionsBase = {
  chart: { type: 'pie', toolbar: { show: false } },
  plotOptions: { pie: { dataLabels: { offset: 0, minAngleToShowLabel: 8 } } },
  legend: { show: false },
  stroke: { width: 1, colors: ['#ffffff'] },
  dataLabels: { enabled: false },
};

const lineChartOptionsBase = {
  chart: { type: 'line', toolbar: { show: false }, zoom: { enabled: false } },
  stroke: { curve: 'smooth', width: 3 },
  colors: ['#7cc6bc'],
  grid: { borderColor: '#f0f0f0', strokeDashArray: 4 },
  markers: { size: 4 },
  legend: { position: 'bottom', horizontalAlign: 'center' },
  dataLabels: { enabled: false },
};

const barChartOptionsBase = {
  chart: { type: 'bar', toolbar: { show: false } },
  plotOptions: { bar: { borderRadius: 8, columnWidth: '70%' } },
  colors: ['#b8e8ff'],
  grid: { borderColor: '#f0f0f0', strokeDashArray: 4 },
  dataLabels: { enabled: false },
  legend: { position: 'bottom', horizontalAlign: 'center' },
};

function MetricCard({ item }) {
  const Icon = METRIC_ICONS[item.key] || UserOutlined;
  return (
    <Card bordered={false} style={{ ...CARD_SURFACE, minHeight: 168 }} bodyStyle={{ padding: '16px 18px' }}>
      <Row justify="space-between" align="top">
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            display: 'grid',
            placeItems: 'center',
            background: '#f9f6ef',
            color: '#6b6b6b',
            fontSize: 18,
          }}
        >
          <Icon />
        </div>
        <Text style={{ color: '#d09c2f', fontWeight: 600 }}>
          <RiseOutlined /> {item.growth}
        </Text>
      </Row>
      <Title level={2} style={{ margin: '16px 0 4px', fontSize: 32 }}>
        {item.value}
      </Title>
      <Text style={{ color: '#6f6f6f', fontSize: 16, display: 'block' }}>{item.label}</Text>
    </Card>
  );
}

function InvoiceMetricCard({ item }) {
  const Icon = INVOICE_ICONS[item.key] || FileTextOutlined;
  return (
    <Card bordered={false} style={CARD_SURFACE} bodyStyle={{ padding: '18px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: '#F3F4F6',
            display: 'grid',
            placeItems: 'center',
            color: '#6B7280',
            fontSize: 18,
          }}
        >
          <Icon />
        </div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#1A1A1A', lineHeight: 1.2 }}>{item.value}</div>
          <Text style={{ color: '#6B7280', fontSize: 14 }}>{item.label}</Text>
        </div>
      </div>
    </Card>
  );
}

/**
 * @param {{ pageTitle?: string, pageSubtitle?: string, showPageHeader?: boolean }} props
 */
export function AnalyticsOverviewView({
  pageTitle = 'Analytics Overview',
  pageSubtitle = 'Platform metrics, revenue, and subscription insights',
  showPageHeader = true,
}) {
  const { data: overview, isLoading: overviewLoading, isFetching: overviewFetching } =
    useGetAnalyticsOverviewQuery();
  const { data: revenueRaw, isLoading: revenueLoading, isFetching: revenueFetching } =
    useGetAnalyticsRevenueQuery();
  const { data: subscriptionsRaw, isLoading: subsLoading, isFetching: subsFetching } =
    useGetAnalyticsSubscriptionsQuery();
  const { data: usersRaw, isLoading: usersLoading, isFetching: usersFetching } =
    useGetAnalyticsUsersQuery();
  const { data: invoicesRaw, isLoading: invoicesLoading, isFetching: invoicesFetching } =
    useGetAnalyticsInvoicesQuery();

  const loading =
    overviewLoading ||
    revenueLoading ||
    subsLoading ||
    usersLoading ||
    invoicesLoading ||
    overviewFetching ||
    revenueFetching ||
    subsFetching ||
    usersFetching ||
    invoicesFetching;

  const metrics = useMemo(() => buildOverviewMetrics(overview) ?? [], [overview]);

  const subscriptionData = useMemo(
    () => normalizeSubscriptionDistribution(subscriptionsRaw),
    [subscriptionsRaw],
  );

  const subscriptionTotal = subscriptionData.reduce((s, item) => s + item.value, 0) || 1;
  const subscriptionLabels = subscriptionData.map((item) => ({
    ...item,
    percent: Math.round((item.value / subscriptionTotal) * 100),
  }));

  const subscriptionChartOptions = useMemo(
    () => ({
      ...pieChartOptionsBase,
      labels: subscriptionData.map((d) => d.label),
      colors: subscriptionData.map((d) => d.color),
      tooltip: { y: { formatter: (val) => `${val} subscriptions` } },
    }),
    [subscriptionData],
  );

  const revenueChart = useMemo(() => normalizeRevenueChart(revenueRaw), [revenueRaw]);

  const revenueOptions = useMemo(() => {
    const dataArr = revenueChart.series[0]?.data ?? [];
    const maxVal = dataArr.length ? Math.max(...dataArr, 0) : 0;
    const roundedMax = Math.max(40, Math.ceil(maxVal / 40) * 40) || 40;
    const unit = revenueChart.unit === 'BDT' ? '৳' : revenueChart.unit;
    return {
      ...barChartOptionsBase,
      xaxis: { categories: revenueChart.categories },
      yaxis: {
        min: 0,
        max: roundedMax,
        tickAmount: 4,
        labels: { formatter: (val) => `${unit} ${val}` },
      },
    };
  }, [revenueChart]);

  const userGrowthChart = useMemo(() => normalizeUserGrowthChart(usersRaw), [usersRaw]);

  const userGrowthOptions = useMemo(() => {
    const dataArr = userGrowthChart.series[0]?.data ?? [];
    const maxVal = dataArr.length ? Math.max(...dataArr, 0) : 0;
    const roundedMax = Math.max(20, Math.ceil(maxVal / 20) * 20) || 20;
    return {
      ...lineChartOptionsBase,
      xaxis: { categories: userGrowthChart.categories },
      yaxis: { min: 0, max: roundedMax, tickAmount: 4 },
    };
  }, [userGrowthChart]);

  const invoiceMetrics = useMemo(() => buildInvoiceMetrics(invoicesRaw) ?? [], [invoicesRaw]);

  const subscriptionsTitle = subscriptionsRaw?.title || 'Subscription Distribution';
  const revenueTitle = revenueChart.title || 'Revenue';
  const userGrowthTitle = userGrowthChart.title || 'User Growth';

  return (
    <Spin spinning={loading}>
      <div style={{ minHeight: 120 }}>
        {showPageHeader ? (
          <div style={{ marginBottom: 18 }}>
            <Title level={2} style={{ marginBottom: 4, color: '#1A1A1A' }}>
              {pageTitle}
            </Title>
            <Text style={{ color: '#888888', fontSize: 15 }}>{pageSubtitle}</Text>
          </div>
        ) : null}

        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          {metrics.map((item) => (
            <Col xs={24} sm={12} lg={6} key={item.key}>
              <MetricCard item={item} />
            </Col>
          ))}
        </Row>

        <Card bordered={false} style={{ ...CARD_SURFACE, marginBottom: 16 }}>
          <Title level={3} style={{ marginTop: 0, marginBottom: 4 }}>
            {subscriptionsTitle}
          </Title>
          <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 12 }}>
            Breakdown of subscriptions by status
          </Text>
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} lg={14}>
              <div
                style={{
                  maxWidth: 560,
                  height: 320,
                  margin: '0 auto',
                  position: 'relative',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                {subscriptionData.length ? (
                  <>
                    <ApexChart
                      type="pie"
                      height={280}
                      width={420}
                      options={subscriptionChartOptions}
                      series={subscriptionData.map((d) => d.value)}
                    />
                    {subscriptionLabels.map((item, idx) => (
                      <Text
                        key={`pie-${item.label}-${idx}`}
                        style={{
                          position: 'absolute',
                          fontSize: 13,
                          fontWeight: 600,
                          color: item.color,
                          lineHeight: 1,
                          ...(PIE_LABEL_POSITIONS[idx % PIE_LABEL_POSITIONS.length] || {}),
                        }}
                      >
                        {item.label}: {item.percent}%
                      </Text>
                    ))}
                  </>
                ) : (
                  <Text type="secondary">No subscription data available</Text>
                )}
              </div>
            </Col>
            <Col xs={24} lg={10}>
              <Space direction="vertical" size={16} style={{ width: '100%' }}>
                {subscriptionData.map((item) => {
                  const percent = Math.round((item.value / subscriptionTotal) * 100);
                  return (
                    <Row key={item.label} justify="space-between" align="middle" wrap={false}>
                      <Space>
                        <span
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: 4,
                            background: item.color,
                            display: 'inline-block',
                          }}
                        />
                        <Text strong>{item.label}</Text>
                      </Space>
                      <Text style={{ color: '#555' }}>
                        {item.value} ({percent}%)
                      </Text>
                    </Row>
                  );
                })}
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} lg={12}>
            <Card bordered={false} style={CARD_SURFACE}>
              <Title level={3} style={{ margin: 0, marginBottom: 4 }}>
                {userGrowthTitle}
              </Title>
              <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 12 }}>
                User growth over time
              </Text>
              {userGrowthChart.categories.length ? (
                <ApexChart
                  type="line"
                  height={280}
                  options={userGrowthOptions}
                  series={userGrowthChart.series}
                />
              ) : (
                <Text type="secondary" style={{ display: 'block', padding: '48px 0', textAlign: 'center' }}>
                  No user growth data available
                </Text>
              )}
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card bordered={false} style={CARD_SURFACE}>
              <Title level={3} style={{ margin: 0, marginBottom: 4 }}>
                {revenueTitle}
              </Title>
              <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 12 }}>
                Revenue by period ({revenueChart.unit || 'BDT'})
              </Text>
              {revenueChart.categories.length ? (
                <ApexChart type="bar" height={280} options={revenueOptions} series={revenueChart.series} />
              ) : (
                <Text type="secondary" style={{ display: 'block', padding: '48px 0', textAlign: 'center' }}>
                  No revenue data available
                </Text>
              )}
            </Card>
          </Col>
        </Row>

        <Card bordered={false} style={CARD_SURFACE}>
          <Title level={3} style={{ marginTop: 0, marginBottom: 4 }}>
            Invoice Analytics
          </Title>
          <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 16 }}>
            Billing and payment summary
          </Text>
          <Row gutter={[14, 14]}>
            {invoiceMetrics.map((item) => (
              <Col xs={24} sm={12} lg={6} key={item.key}>
                <InvoiceMetricCard item={item} />
              </Col>
            ))}
          </Row>
        </Card>
      </div>
    </Spin>
  );
}

export default AnalyticsOverviewView;
