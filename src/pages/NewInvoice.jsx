import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';

const DAY_MS = 86_400_000;

function billingBoundary(start, months) {
  const boundary = new Date(start);
  const day = boundary.getUTCDate();
  boundary.setUTCDate(1);
  boundary.setUTCMonth(boundary.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(boundary.getUTCFullYear(), boundary.getUTCMonth() + 1, 0)).getUTCDate();
  boundary.setUTCDate(Math.min(day, lastDay));
  return boundary;
}

function billingMonths(startDate, endDate) {
  if (!startDate || !endDate || endDate < startDate) return 0;

  const start = new Date(startDate);
  const end = new Date(new Date(endDate).getTime() + DAY_MS);
  let months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12
    + end.getUTCMonth() - start.getUTCMonth();
  if (billingBoundary(start, months) > end) months -= 1;
  const periodStart = billingBoundary(start, months);
  const periodEnd = billingBoundary(start, months + 1);
  return months + (end - periodStart) / (periodEnd - periodStart);
}

export default function NewInvoice() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialCustomerId = useRef(searchParams.get('customerId') || '');
  const [customers, setCustomers] = useState(null);
  const [hasCompany, setHasCompany] = useState(null);
  const [setupError, setSetupError] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [form, setForm] = useState({
    customerId: initialCustomerId.current,
    dueDate: '',
    billingStartDate: '',
    billingEndDate: '',
    amountType: 'BEFORE_GST',
    priceBasis: 'MONTHLY',
    monthlyAmount: '',
    fullAmount: '',
    paymentMode: 'Online',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api.getCompany()
      .then(company => {
        if (active && company !== undefined) setHasCompany(Boolean(company));
      })
      .catch(err => {
        if (!active) return;
        if (err.status === 404) setHasCompany(false);
        else setSetupError(true);
      });

    api.getCustomers()
      .then(list => {
        if (!active || !list) return;
        setCustomers(list);
        const found = list.find(c => c.customerId === initialCustomerId.current);
        if (found) setSelectedCustomer(found);
        setForm(f => ({
          ...f,
          customerId: found?.customerId ?? '',
          monthlyAmount: found?.defaultAmount ? String(found.defaultAmount) : f.monthlyAmount,
        }));
      })
      .catch(() => {
        if (active) setSetupError(true);
      });

    return () => { active = false; };
  }, []);

  const missingCustomers = customers?.length === 0;
  const canCreateInvoice = hasCompany === true && customers?.length > 0 && !setupError;

  function handleChange(e) {
    const { name, value } = e.target;
    if (name === 'customerId') {
      const found = customers.find(c => c.customerId === value) || null;
      setSelectedCustomer(found);
      setForm(f => ({
        ...f,
        customerId: value,
        fullAmount: '',
        monthlyAmount: found?.defaultAmount ? String(found.defaultAmount) : '',
      }));
      return;
    }
    setForm(f => ({ ...f, [name]: value }));
  }

  function applyMonthShortcut(months) {
    if (!form.billingStartDate) return;
    const boundary = billingBoundary(new Date(form.billingStartDate), months);
    const endDate = new Date(boundary.getTime() - DAY_MS).toISOString().slice(0, 10);
    setForm(f => ({ ...f, billingEndDate: endDate }));
  }

  const months = billingMonths(form.billingStartDate, form.billingEndDate);
  const isMonthly = form.priceBasis === 'MONTHLY';
  const totalAmount = isMonthly
    ? Math.round(Number(form.monthlyAmount) * months * 100) / 100
    : Number(form.fullAmount);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canCreateInvoice || saving) return;
    if (!months || totalAmount <= 0) {
      setError('Choose a valid billing period and enter an amount that gives a positive total.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.createInvoice({ ...form, amount: totalAmount });
      navigate('/invoices');
    } catch (err) {
      setError(err.message || 'Failed to create invoice.');
      setSaving(false);
    }
  }

  return (
    <div className="p-4 md:p-8 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/invoices')} className="text-[#1e40af] hover:underline text-sm font-semibold">
          ← Invoices
        </button>
        <span className="text-[#c4c5d5]">/</span>
        <h1 className="text-[#1a1b22] font-extrabold text-xl md:text-2xl">Create New Invoice</h1>
      </div>

      {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">{error}</div>}

      {(hasCompany === false || missingCustomers) && (
        <div role="alert" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-semibold">You need a company profile and at least one customer to create an invoice.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {hasCompany === false && <li><Link className="font-semibold underline" to="/settings">Set up your company profile</Link></li>}
            {missingCustomers && <li><Link className="font-semibold underline" to="/customers">Add your first customer</Link></li>}
          </ul>
        </div>
      )}
      {setupError && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          We couldn’t check your invoice setup. Refresh this page to try again.
        </p>
      )}
      {!setupError && (hasCompany === null || customers === null) && (
        <p role="status" className="mb-4 text-sm text-[#444653]">Checking invoice setup…</p>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="bg-white border border-[#c4c5d5] rounded-2xl p-4 md:p-6">
          <h2 className="text-[#1a1b22] font-bold text-lg mb-4">Invoice Details</h2>
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase mb-1">
                Customer <span className="text-red-500">*</span>
              </label>
              <select
                name="customerId"
                value={form.customerId}
                onChange={handleChange}
                required
                disabled={!customers?.length}
                className="w-full px-4 py-3 border border-[#c4c5d5] rounded-xl bg-white text-[#1a1b22] focus:outline-none focus:border-[#1e40af] text-sm"
              >
                <option value="">Select a customer...</option>
                {customers?.map(c => (
                  <option key={c.customerId} value={c.customerId}>
                    {c.name} ({c.customerId})
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-[#f8f9ff] border border-[#c4c5d5] rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#1e40af] uppercase tracking-[0.6px]">Customer Details</span>
                {selectedCustomer && (
                  <button
                    type="button"
                    onClick={() => navigate(`/customers/${selectedCustomer.customerId}`)}
                    className="text-xs text-[#1e40af] font-semibold hover:underline"
                  >
                    Edit in Customers →
                  </button>
                )}
              </div>
              {selectedCustomer ? (
                <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                  {[
                    ['Name', selectedCustomer.name],
                    ['Customer ID', selectedCustomer.customerId],
                    ['Phone', selectedCustomer.phoneNumber],
                    ['Connection ID', selectedCustomer.connectionId],
                    ['Internet Speed', selectedCustomer.internetSpeed],
                    ['Address', selectedCustomer.address],
                    ['Status', selectedCustomer.status],
                    ['Default Amount', selectedCustomer.defaultAmount ? `Rs.${selectedCustomer.defaultAmount}` : null],
                  ].map(([label, val]) => val ? (
                    <div key={label}>
                      <div className="text-[10px] font-semibold text-[#444653] uppercase tracking-[0.5px]">{label}</div>
                      <div className="text-sm text-[#1a1b22] font-medium">{val}</div>
                    </div>
                  ) : null)}
                </div>
              ) : (
                <p className="text-sm text-[#999]">Select a customer above to see their details here.</p>
              )}
            </div>

            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
                <Field label="Billing Start Date" name="billingStartDate" type="date" value={form.billingStartDate} onChange={handleChange} required />
                <Field label="Billing End Date" name="billingEndDate" type="date" value={form.billingEndDate} onChange={handleChange} required />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#444653] font-semibold">Quick select:</span>
                {[1, 3, 6, 12].map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => applyMonthShortcut(m)}
                    disabled={!form.billingStartDate}
                    className="text-xs font-bold px-3 py-1 rounded-lg border border-[#c4c5d5] text-[#1e40af] hover:bg-[#eff6ff] hover:border-[#1e40af] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    {m}M
                  </button>
                ))}
              </div>
            </div>

            <Field label="Due Date" name="dueDate" type="date" value={form.dueDate} onChange={handleChange} required />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="priceBasis" className="block text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase mb-1">Price entered as</label>
                <select id="priceBasis" name="priceBasis" value={form.priceBasis} onChange={handleChange}
                  className="w-full px-4 py-3 border border-[#c4c5d5] rounded-xl bg-white text-[#1a1b22] focus:outline-none focus:border-[#1e40af] text-sm">
                  <option value="MONTHLY">One month’s cost</option>
                  <option value="FULL_PERIOD">Full billing period cost</option>
                </select>
              </div>
              <Field
                label={isMonthly ? 'Monthly Amount (Rs.)' : 'Full Period Amount (Rs.)'}
                name={isMonthly ? 'monthlyAmount' : 'fullAmount'}
                type="number" min="0.01" step="0.01"
                value={isMonthly ? form.monthlyAmount : form.fullAmount}
                onChange={handleChange} required
              />
              <div>
                <label className="block text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase mb-1">Amount Type <span className="text-red-500">*</span></label>
                <select name="amountType" value={form.amountType} onChange={handleChange} required
                  className="w-full px-4 py-3 border border-[#c4c5d5] rounded-xl bg-white text-[#1a1b22] focus:outline-none focus:border-[#1e40af] text-sm">
                  <option value="BEFORE_GST">Before GST</option>
                  <option value="INCLUDING_GST">Including GST</option>
                </select>
              </div>
            </div>

            {months > 0 && totalAmount > 0 && (
              <p className="text-sm font-semibold text-[#444653]">
                Billing period amount {form.amountType === 'INCLUDING_GST' ? 'including GST' : 'before GST'}: Rs. {totalAmount.toFixed(2)}
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase mb-1">
                Payment Mode <span className="text-red-500">*</span>
              </label>
              <select name="paymentMode" value={form.paymentMode} onChange={handleChange} required
                className="w-full px-4 py-3 border border-[#c4c5d5] rounded-xl bg-white text-[#1a1b22] focus:outline-none focus:border-[#1e40af] text-sm">
                <option value="Online">Online</option>
                <option value="Cash">Cash</option>
                <option value="Cheque">Cheque</option>
                <option value="UPI">UPI</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button type="button" onClick={() => navigate('/invoices')} className="px-5 py-3 border border-[#c4c5d5] rounded-xl text-[#444653] font-semibold hover:bg-[#f0f0f5] transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={saving || !canCreateInvoice} className="bg-[#1e40af] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#1d3a9e] transition-colors disabled:opacity-60">
            {saving ? 'Creating...' : 'Create Invoice'}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, name, value, onChange, required, type = 'text', placeholder, min, step }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase mb-1">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        name={name} value={value} onChange={onChange} required={required}
        type={type} placeholder={placeholder} min={min} step={step}
        className="w-full px-4 py-3 border border-[#c4c5d5] rounded-xl bg-white text-[#1a1b22] placeholder-[#999] focus:outline-none focus:border-[#1e40af] text-sm"
      />
    </div>
  );
}
