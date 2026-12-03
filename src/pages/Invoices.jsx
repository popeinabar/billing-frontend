import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function Invoices() {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState('');

  useEffect(() => {
    api.getInvoices()
      .then(setInvoices)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = invoices.filter(inv =>
    (inv.invoiceNumber || '').toLowerCase().includes(search.toLowerCase()) ||
    (inv.customerId || '').toLowerCase().includes(search.toLowerCase())
  );

  async function handleStatusChange(invoiceNumber, status) {
    setUpdatingStatus(invoiceNumber);
    try {
      const updated = await api.updateInvoiceStatus(invoiceNumber, status);
      setInvoices(prev => prev.map(i => i.invoiceNumber === invoiceNumber ? { ...i, status: updated.status } : i));
    } catch (e) {
      alert('Failed to update status: ' + e.message);
    } finally {
      setUpdatingStatus('');
    }
  }

  async function handleDownloadPdf(invoiceNumber) {
    setGenerating(invoiceNumber);
    try {
      const pdf = await api.downloadPdf(invoiceNumber);
      if (!pdf) return;

      const url = URL.createObjectURL(pdf);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${invoiceNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      alert('Failed to download PDF: ' + e.message);
    } finally {
      setGenerating('');
    }
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[#1a1b22] font-extrabold text-2xl md:text-3xl">Invoices</h1>
          <p className="text-[#444653] text-sm mt-1">{invoices.length} total invoices</p>
        </div>
        <button
          onClick={() => navigate('/invoices/new')}
          className="flex items-center gap-2 bg-[#1e40af] text-white px-4 py-2.5 md:px-5 md:py-3 rounded-xl font-bold hover:bg-[#1d3a9e] transition-colors text-sm"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 1v14M1 8h14" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
          </svg>
          <span className="hidden sm:inline">Create </span>Invoice
        </button>
      </div>

      <div className="relative mb-6">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2" width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="7" cy="7" r="5" stroke="#444653" strokeWidth="1.5"/>
          <path d="M11 11l3 3" stroke="#444653" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by invoice number or customer ID..."
          className="w-full pl-10 pr-4 py-3 border border-[#c4c5d5] rounded-xl bg-white text-[#1a1b22] placeholder-[#999] focus:outline-none focus:border-[#1e40af] text-sm"
        />
      </div>

      {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">{error}</div>}

      {/* Mobile cards */}
      <div className="md:hidden flex flex-col gap-3">
        {loading ? (
          <div className="text-center py-12 text-[#444653]">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-[#444653]">No invoices found</div>
        ) : (
          filtered.map(inv => (
            <div key={inv.invoiceNumber} className="bg-white border border-[#c4c5d5] rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-mono text-[#1e40af] font-semibold">{inv.invoiceNumber}</span>
                <select
                  value={inv.status || 'PENDING'}
                  disabled={updatingStatus === inv.invoiceNumber}
                  onChange={e => handleStatusChange(inv.invoiceNumber, e.target.value)}
                  className={`text-xs font-bold px-2 py-1 rounded border-0 cursor-pointer focus:outline-none ${
                    (inv.status || 'PENDING') === 'PAID' ? 'bg-[#d1fae5] text-[#065f46]' :
                    (inv.status || 'PENDING') === 'OVERDUE' ? 'bg-[#fee2e2] text-[#991b1b]' :
                    'bg-[#fef3c7] text-[#92400e]'
                  }`}
                >
                  <option value="PENDING">PENDING</option>
                  <option value="PAID">PAID</option>
                  <option value="OVERDUE">OVERDUE</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-1 text-xs text-[#444653] mb-3">
                <div><span className="font-semibold">Customer: </span>{inv.customerId}</div>
                <div><span className="font-semibold">Amount: </span>Rs.{inv.finalAmount}</div>
                <div><span className="font-semibold">Date: </span>{inv.invoiceDate}</div>
                <div><span className="font-semibold">Due: </span>{inv.dueDate}</div>
              </div>
              <div className="flex gap-4 pt-2 border-t border-[#f0f0f5]">
                <a href={api.previewInvoice(inv.invoiceNumber)} target="_blank" rel="noreferrer" className="text-xs font-semibold text-[#1e40af]">Preview</a>
                <button onClick={() => handleDownloadPdf(inv.invoiceNumber)} disabled={generating === inv.invoiceNumber} className="text-xs font-semibold text-[#1e40af] disabled:opacity-50">
                  {generating === inv.invoiceNumber ? 'Generating...' : 'Download PDF'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block bg-white border border-[#c4c5d5] rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#e5e7eb]">
              <th className="text-left px-6 py-4 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Invoice #</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Customer</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Date</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Due Date</th>
              <th className="text-right px-6 py-4 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Amount</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Status</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="text-center py-12 text-[#444653]">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-12 text-[#444653]">No invoices found</td></tr>
            ) : (
              filtered.map(inv => (
                <tr key={inv.invoiceNumber} className="border-t border-[rgba(196,197,213,0.3)] hover:bg-[#f8f9ff] transition-colors">
                  <td className="px-6 py-4 text-sm font-mono text-[#1e40af] font-semibold">{inv.invoiceNumber}</td>
                  <td className="px-6 py-4 text-sm text-[#1a1b22]">{inv.customerId}</td>
                  <td className="px-6 py-4 text-sm text-[#444653]">{inv.invoiceDate}</td>
                  <td className="px-6 py-4 text-sm text-[#444653]">{inv.dueDate}</td>
                  <td className="px-6 py-4 text-sm text-[#1a1b22] font-semibold text-right">Rs.{inv.finalAmount}</td>
                  <td className="px-6 py-4">
                    <select
                      value={inv.status || 'PENDING'}
                      disabled={updatingStatus === inv.invoiceNumber}
                      onChange={e => handleStatusChange(inv.invoiceNumber, e.target.value)}
                      className={`text-xs font-bold px-2 py-1 rounded border-0 cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#1e40af] ${
                        (inv.status || 'PENDING') === 'PAID' ? 'bg-[#d1fae5] text-[#065f46]' :
                        (inv.status || 'PENDING') === 'OVERDUE' ? 'bg-[#fee2e2] text-[#991b1b]' :
                        'bg-[#fef3c7] text-[#92400e]'
                      }`}
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="PAID">PAID</option>
                      <option value="OVERDUE">OVERDUE</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2 items-center">
                      <a href={api.previewInvoice(inv.invoiceNumber)} target="_blank" rel="noreferrer" className="text-xs font-semibold text-[#1e40af] hover:underline">Preview</a>
                      <span className="text-[#c4c5d5]">|</span>
                      <button onClick={() => handleDownloadPdf(inv.invoiceNumber)} disabled={generating === inv.invoiceNumber} className="text-xs font-semibold text-[#1e40af] hover:underline disabled:opacity-50">
                        {generating === inv.invoiceNumber ? 'Generating...' : 'PDF'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
