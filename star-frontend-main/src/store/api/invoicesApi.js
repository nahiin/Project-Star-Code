import { apiSlice } from './apiSlice';

function unwrapInvoice(response) {
  return response?.invoice ?? response?.data?.invoice ?? response?.data ?? response;
}

function normalizeInvoicesList(response) {
  if (response == null) return [];
  if (Array.isArray(response)) return response;
  const invoices = response?.invoices ?? response?.data;
  if (Array.isArray(invoices)) return invoices;
  return [];
}

function unwrapInvoiceMutation(response) {
  return {
    message: response?.message,
    invoice: unwrapInvoice(response),
  };
}

export const invoicesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getInvoiceStatistics: builder.query({
      query: () => ({
        url: '/invoices/statistics',
      }),
      providesTags: [{ type: 'Invoices', id: 'STATISTICS' }],
    }),

    getInvoices: builder.query({
      query: (params = {}) => ({
        url: '/invoices',
        params,
      }),
      transformResponse: (response) => normalizeInvoicesList(response),
      providesTags: [{ type: 'Invoices', id: 'LIST' }],
    }),

    getMyInvoices: builder.query({
      query: () => ({
        url: '/invoices/my-invoices',
      }),
      transformResponse: (response) => normalizeInvoicesList(response),
      providesTags: [{ type: 'Invoices', id: 'MY_LIST' }],
    }),

    getInvoiceById: builder.query({
      query: (invoiceId) => ({
        url: `/invoices/${invoiceId}`,
      }),
      transformResponse: (response) => unwrapInvoice(response),
      providesTags: (result, error, invoiceId) => [{ type: 'Invoices', id: invoiceId }],
    }),

    markInvoicePaid: builder.mutation({
      query: ({ invoiceId, paid_date, notes }) => ({
        url: `/invoices/${invoiceId}/mark-paid`,
        method: 'POST',
        body: { paid_date, notes },
      }),
      transformResponse: unwrapInvoiceMutation,
      invalidatesTags: (result, error, { invoiceId }) => [
        { type: 'Invoices', id: 'LIST' },
        { type: 'Invoices', id: 'MY_LIST' },
        { type: 'Invoices', id: 'STATISTICS' },
        { type: 'Invoices', id: invoiceId },
      ],
    }),

    markInvoiceFailed: builder.mutation({
      query: ({ invoiceId, notes }) => ({
        url: `/invoices/${invoiceId}/mark-failed`,
        method: 'POST',
        body: { notes },
      }),
      transformResponse: unwrapInvoiceMutation,
      invalidatesTags: (result, error, { invoiceId }) => [
        { type: 'Invoices', id: 'LIST' },
        { type: 'Invoices', id: 'MY_LIST' },
        { type: 'Invoices', id: 'STATISTICS' },
        { type: 'Invoices', id: invoiceId },
      ],
    }),

    refundInvoice: builder.mutation({
      query: ({ invoiceId, notes }) => ({
        url: `/invoices/${invoiceId}/refund`,
        method: 'POST',
        body: { notes },
      }),
      transformResponse: unwrapInvoiceMutation,
      invalidatesTags: (result, error, { invoiceId }) => [
        { type: 'Invoices', id: 'LIST' },
        { type: 'Invoices', id: 'MY_LIST' },
        { type: 'Invoices', id: 'STATISTICS' },
        { type: 'Invoices', id: invoiceId },
      ],
    }),
  }),
});

export const {
  useGetInvoiceStatisticsQuery,
  useGetInvoicesQuery,
  useGetMyInvoicesQuery,
  useGetInvoiceByIdQuery,
  useLazyGetInvoiceByIdQuery,
  useMarkInvoicePaidMutation,
  useMarkInvoiceFailedMutation,
  useRefundInvoiceMutation,
} = invoicesApi;
