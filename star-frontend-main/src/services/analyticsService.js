const PIE_COLORS = ['#61cdc2', '#7cd3ff', '#f5b21c', '#d79a15', '#84c8f8', '#f0a978', '#c8920a'];

export function formatGrowthPercent(value) {
  const n = Number(value);
  if (Number.isNaN(n)) return '+0%';
  const sign = n > 0 ? '+' : '';
  return `${sign}${n % 1 === 0 ? n : n.toFixed(1)}%`;
}

export function formatCount(value) {
  const n = Number(value);
  if (Number.isNaN(n)) return '—';
  return n.toLocaleString('en-US');
}

export function formatCurrency(value, currency = 'BDT') {
  const n = Number(value);
  if (Number.isNaN(n)) return '—';
  const symbol = currency === 'BDT' ? '৳' : currency;
  if (n >= 100000) return `${symbol} ${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `${symbol} ${(n / 1000).toFixed(1)}K`;
  return `${symbol} ${n.toLocaleString('en-US')}`;
}

export function buildOverviewMetrics(overview) {
  if (!overview || typeof overview !== 'object') return null;
  return [
    {
      key: 'users',
      label: 'Total Users',
      value: formatCount(overview.total_users),
      growth: formatGrowthPercent(overview.users_growth),
      color: '#f0c36d',
    },
    {
      key: 'active_users',
      label: 'Active Users',
      value: formatCount(overview.active_users),
      growth: formatGrowthPercent(overview.users_growth),
      color: '#84c8f8',
    },
    {
      key: 'subscriptions',
      label: 'Active Subscriptions',
      value: formatCount(overview.active_subscriptions),
      growth: formatGrowthPercent(overview.users_growth),
      color: '#e5d8a6',
    },
    {
      key: 'revenue',
      label: 'Revenue This Month',
      value: formatCurrency(overview.monthly_revenue),
      growth: formatGrowthPercent(overview.revenue_growth),
      color: '#f0a978',
    },
  ];
}

export function normalizeSubscriptionDistribution(response) {
  const rows = Array.isArray(response?.data) ? response.data : [];
  if (!rows.length) return [];
  return rows.map((row, i) => ({
    label: String(row.status || 'unknown')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase()),
    value: Number(row.count) || 0,
    color: PIE_COLORS[i % PIE_COLORS.length],
  }));
}

export function normalizeRevenueChart(response) {
  const rows = Array.isArray(response?.data) ? response.data : [];
  const unit = response?.unit || 'BDT';
  const title = response?.title || 'Revenue';
  if (!rows.length) return { title, unit, categories: [], series: [{ name: title, data: [] }] };
  return {
    title,
    unit,
    categories: rows.map((r) => r.period ?? '—'),
    series: [
      {
        name: title,
        data: rows.map((r) => Number(r.revenue) || 0),
      },
    ],
  };
}

export function normalizeUserGrowthChart(response) {
  const title = response?.title || 'User Growth';
  const raw = response?.data;
  if (!Array.isArray(raw) || !raw.length) {
    return { title, categories: [], series: [{ name: 'New Users', data: [] }] };
  }

  if (typeof raw[0] === 'number') {
    return {
      title,
      categories: raw.map((_, i) => `Day ${i + 1}`),
      series: [{ name: 'New Users', data: raw }],
    };
  }

  if (typeof raw[0] === 'string') {
    const asNumbers = raw.map((v) => Number(v));
    if (asNumbers.every((n) => !Number.isNaN(n))) {
      return {
        title,
        categories: raw.map((_, i) => `Day ${i + 1}`),
        series: [{ name: 'New Users', data: asNumbers }],
      };
    }
    return {
      title,
      categories: raw,
      series: [{ name: 'New Users', data: raw.map(() => 0) }],
    };
  }

  if (typeof raw[0] === 'object' && raw[0] !== null) {
    return {
      title,
      categories: raw.map((r) => r.period ?? r.label ?? r.date ?? '—'),
      series: [
        {
          name: 'New Users',
          data: raw.map((r) => Number(r.count ?? r.users ?? r.value) || 0),
        },
      ],
    };
  }

  return { title, categories: [], series: [{ name: 'New Users', data: [] }] };
}

export function buildInvoiceMetrics(invoices) {
  if (!invoices || typeof invoices !== 'object') return null;
  return [
    {
      key: 'total_invoices',
      label: 'Total Invoices',
      value: formatCount(invoices.total_invoices),
    },
    {
      key: 'invoice_revenue',
      label: 'Invoice Revenue',
      value: formatCurrency(invoices.total_revenue),
    },
    {
      key: 'pending',
      label: 'Pending Amount',
      value: formatCurrency(invoices.pending_amount),
    },
    {
      key: 'refunded',
      label: 'Refunded Amount',
      value: formatCurrency(invoices.refunded_amount),
    },
  ];
}
