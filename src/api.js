import { getToken, clearToken } from './auth';

const BASE = import.meta.env.VITE_API_URL || '/api';

async function req(path, { headers, ...options } = {}, readBody = response => response.json()) {
  const token = getToken();
  const res = await fetch(BASE + path, {
    headers: {
      ...(!(options.body instanceof FormData) && { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...options,
  });
  if (res.status === 401 || res.status === 403) {
    clearToken();
    window.location.href = '/login';
    return;
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const error = new Error(err.message || (res.status === 413 ? 'Upload is too large.' : `HTTP ${res.status}`));
    error.status = res.status;
    error.validationErrors = err.validationErrors;
    throw error;
  }
  if (res.status === 204) return null;
  return readBody(res);
}

function uploadCompanyImage(path, file) {
  const body = new FormData();
  body.append('file', file);
  return req(path, { method: 'POST', body });
}

const NUMERIC_FIELDS = new Set(['defaultAmount', 'amount', 'gstPercentage']);

function pick(obj, keys) {
  return Object.fromEntries(
    keys
      .filter(k => obj[k] !== undefined && obj[k] !== '')
      .map(k => [k, NUMERIC_FIELDS.has(k) ? Number(obj[k]) : obj[k]])
  );
}

const CUSTOMER_FIELDS = [
  'customerId', 'connectionId', 'name', 'phoneNumber',
  'address', 'internetSpeed', 'defaultAmount', 'status',
];

const COMPANY_FIELDS = [
  'companyName', 'gstNumber', 'panNumber', 'address', 'phoneNumber',
  'email', 'website', 'upiId', 'bankName', 'accountHolderName',
  'accountNumber', 'ifscCode', 'invoicePrefix', 'gstPercentage',
  'logoPath', 'qrCodePath',
];

const INVOICE_FIELDS = [
  'customerId', 'billingStartDate', 'billingEndDate', 'dueDate',
  'amountType', 'amount', 'paymentMode',
];

export const api = {
  // Customers
  getCustomers: () => req('/customers'),
  getCustomer: (id) => req(`/customers/${id}`),
  createCustomer: (data) => req('/customers', { method: 'POST', body: JSON.stringify(pick(data, CUSTOMER_FIELDS)) }),
  updateCustomer: (id, data) => req(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(pick(data, CUSTOMER_FIELDS)) }),
  deleteCustomer: (id) => req(`/customers/${id}`, { method: 'DELETE' }),

  // Invoices
  getInvoices: () => req('/invoices'),
  getInvoicesByCustomer: (customerId) => req(`/invoices/customer/${customerId}`),
  createInvoice: (data) => req('/invoices', { method: 'POST', body: JSON.stringify(pick(data, INVOICE_FIELDS)) }),
  updateInvoiceStatus: (invoiceNumber, status) => req(`/invoices/${invoiceNumber}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  generatePdf: (invoiceNumber) => req(`/invoices/${invoiceNumber}/generate-pdf`, { method: 'POST' }),
  downloadPdf: (invoiceNumber) => `${BASE}/invoices/${invoiceNumber}/download?token=${getToken()}`,
  previewInvoice: (invoiceNumber) => `${BASE}/invoices/${invoiceNumber}/preview?token=${getToken()}`,

  // Auth
  login: async (username, password) => {
    const res = await fetch(BASE + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Invalid username or password');
    }
    return res.json();
  },

  // Company
  uploadCompanyLogo: file => uploadCompanyImage('/company/logo', file),
  uploadCompanyQr: file => uploadCompanyImage('/company/qr', file),
  getCompanyImage: (path, signal) => req(
    `/company/image?path=${encodeURIComponent(path)}`,
    { signal },
    response => response.blob(),
  ),
  getCompany: () => req('/company'),
  createCompany: (data) => req('/company', { method: 'POST', body: JSON.stringify(pick(data, COMPANY_FIELDS)) }),
  updateCompany: (data) => req('/company', { method: 'PUT', body: JSON.stringify(pick(data, COMPANY_FIELDS)) }),
};
