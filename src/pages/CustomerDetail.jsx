import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';

const INITIAL = {
  name: '', phoneNumber: '', address: '',
  internetSpeed: '', connectionId: '', customerId: '',
  defaultAmount: '', status: 'ACTIVE',
};

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === 'new';

  const [form, setForm] = useState(INITIAL);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    if (isNew) return;
    api.getCustomer(id)
      .then(data => setForm({ ...INITIAL, ...data }))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
    api.getInvoicesByCustomer(id)
      .then(setInvoices)
      .catch(() => {});
  }, [id, isNew]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (isNew) {
        await api.createCustomer(form);
      } else {
        await api.updateCustomer(id, form);
      }
      navigate('/customers');
    } catch (err) {
      setError(err.message || 'Failed to save.');
      setSaving(false);
    }
  }

  if (loading) return <div className="p-8 text-[#444653]">Loading...</div>;

  return (
    <div className="p-4 md:p-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/customers')} className="text-[#1e40af] hover:underline text-sm font-semibold">
          ← Customers
        </button>
        <span className="text-[#c4c5d5]">/</span>
        <h1 className="text-[#1a1b22] font-extrabold text-xl md:text-2xl">
          {isNew ? 'Add New Customer' : form.name || id}
        </h1>
      </div>

      {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="bg-white border border-[#c4c5d5] rounded-2xl p-4 md:p-6 mb-6">
          <h2 className="text-[#1a1b22] font-bold text-lg mb-4">Customer Information</h2>
          <div className="flex flex-col gap-4">
            <Field label="Customer ID" name="customerId" value={form.customerId} onChange={handleChange} required placeholder="e.g. CUST-001" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Full Name" name="name" value={form.name} onChange={handleChange} required />
              <Field label="Phone Number" name="phoneNumber" value={form.phoneNumber} onChange={handleChange} required />
            </div>
            <Field label="Address" name="address" value={form.address} onChange={handleChange} required textarea />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Default Amount (Rs.)" name="defaultAmount" type="number" value={form.defaultAmount} onChange={handleChange} required placeholder="e.g. 500" />
              <div>
                <label className="block text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase mb-1">Status <span className="text-red-500">*</span></label>
                <select name="status" value={form.status} onChange={handleChange} required className="w-full px-4 py-3 border border-[#c4c5d5] rounded-xl bg-white text-[#1a1b22] focus:outline-none focus:border-[#1e40af] text-sm">
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="SUSPENDED">Suspended</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#c4c5d5] rounded-2xl p-4 md:p-6 mb-6">
          <h2 className="text-[#1a1b22] font-bold text-lg mb-4">Connection Details</h2>
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Connection ID" name="connectionId" value={form.connectionId} onChange={handleChange} required />
              <Field label="Internet Speed" name="internetSpeed" value={form.internetSpeed} onChange={handleChange} required placeholder="e.g. 100 Mbps" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button type="button" onClick={() => navigate('/customers')} className="px-5 py-3 border border-[#c4c5d5] rounded-xl text-[#444653] font-semibold hover:bg-[#f0f0f5] transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="bg-[#1e40af] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#1d3a9e] transition-colors disabled:opacity-60">
            {saving ? 'Saving...' : isNew ? 'Add Customer' : 'Save Changes'}
          </button>
        </div>
      </form>

      {!isNew && invoices.length > 0 && (
        <div className="bg-white border border-[#c4c5d5] rounded-2xl overflow-hidden mt-6">
          <div className="px-6 py-4 border-b border-[#e5e7eb] flex items-center justify-between">
            <h2 className="text-[#1a1b22] font-bold text-lg">Invoices</h2>
            <button
              onClick={() => navigate(`/invoices/new?customerId=${id}`)}
              className="text-[#1e40af] text-sm font-semibold hover:underline"
            >
              + New Invoice
            </button>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#e5e7eb]">
                <th className="text-left px-6 py-3 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Invoice #</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Date</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Amount</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv.invoiceNumber} className="border-t border-[rgba(196,197,213,0.3)]">
                  <td className="px-6 py-3 text-sm font-mono text-[#1e40af] font-semibold">{inv.invoiceNumber}</td>
                  <td className="px-6 py-3 text-sm text-[#444653]">{inv.invoiceDate}</td>
                  <td className="px-6 py-3 text-sm text-[#1a1b22] font-semibold text-right">Rs.{inv.finalAmount}</td>
                  <td className="px-6 py-3">
                    <span className={`text-xs font-bold px-2 py-1 rounded ${
                      inv.status === 'PAID' ? 'bg-[#d1fae5] text-[#065f46]' :
                      inv.status === 'OVERDUE' ? 'bg-[#fee2e2] text-[#991b1b]' :
                      'bg-[#fef3c7] text-[#92400e]'
                    }`}>{inv.status || 'PENDING'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Field({ label, name, value, onChange, required, type = 'text', textarea, placeholder }) {
  const cls = "w-full px-4 py-3 border border-[#c4c5d5] rounded-xl bg-white text-[#1a1b22] placeholder-[#999] focus:outline-none focus:border-[#1e40af] text-sm";
  return (
    <div>
      <label className="block text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase mb-1">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {textarea ? (
        <textarea name={name} value={value} onChange={onChange} required={required} placeholder={placeholder} rows={3} className={cls} />
      ) : (
        <input name={name} value={value} onChange={onChange} required={required} type={type} placeholder={placeholder} className={cls} />
      )}
    </div>
  );
}
