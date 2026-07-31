import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function Customers() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.getCustomers()
      .then(setCustomers)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter(c =>
    (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.customerId || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.phoneNumber || '').includes(search)
  );

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[#1a1b22] font-extrabold text-2xl md:text-3xl">Customers</h1>
          <p className="text-[#444653] text-sm mt-1">{customers.length} total customers</p>
        </div>
        <button
          onClick={() => navigate('/customers/new')}
          className="flex items-center gap-2 bg-[#1e40af] text-white px-5 py-3 rounded-xl font-bold hover:bg-[#1d3a9e] transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 1v14M1 8h14" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
          </svg>
          Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-[#444653]" width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="7" cy="7" r="5" stroke="#444653" strokeWidth="1.5"/>
          <path d="M11 11l3 3" stroke="#444653" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, ID, or phone..."
          className="w-full pl-10 pr-4 py-3 border border-[#c4c5d5] rounded-xl bg-white text-[#1a1b22] placeholder-[#999] focus:outline-none focus:border-[#1e40af] text-sm"
        />
      </div>

      {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">{error}</div>}

      {/* Mobile cards */}
      <div className="md:hidden flex flex-col gap-3">
        {loading ? (
          <div className="text-center py-12 text-[#444653]">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-[#444653]">No customers found</div>
        ) : (
          filtered.map(c => (
            <div key={c.customerId || c.id} className="bg-white border border-[#c4c5d5] rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#1e40af] flex items-center justify-center shrink-0">
                    <span className="text-white font-bold text-sm">{(c.name || 'U')[0].toUpperCase()}</span>
                  </div>
                  <div>
                    <div className="font-semibold text-[#1a1b22] text-sm">{c.name}</div>
                    <div className="text-[#444653] text-xs font-mono">{c.customerId}</div>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded ${
                  c.status === 'ACTIVE' ? 'bg-[#d1fae5] text-[#065f46]' :
                  c.status === 'INACTIVE' ? 'bg-[#fee2e2] text-[#991b1b]' :
                  'bg-[#fef3c7] text-[#92400e]'
                }`}>{c.status || 'ACTIVE'}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-[#444653] mb-3">
                <div><span className="font-semibold">Phone: </span>{c.phoneNumber}</div>
                <div><span className="font-semibold">Plan: </span>{c.internetSpeed || '—'}</div>
              </div>
              <div className="flex gap-4 pt-2 border-t border-[#f0f0f5]">
                <button onClick={() => navigate(`/customers/${c.customerId}`)} className="text-xs font-semibold text-[#1e40af]">View / Edit</button>
                <button onClick={() => navigate(`/invoices/new?customerId=${c.customerId}`)} className="text-xs font-semibold text-[#1e40af]">+ Invoice</button>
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
              <th className="text-left px-6 py-4 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Customer</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">ID</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Phone</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Plan</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Status</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-12 text-[#444653]">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-[#444653]">No customers found</td></tr>
            ) : (
              filtered.map(c => (
                <tr key={c.customerId || c.id} className="border-t border-[rgba(196,197,213,0.3)] hover:bg-[#f8f9ff] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#1e40af] flex items-center justify-center shrink-0">
                        <span className="text-white font-bold text-sm">{(c.name || 'U')[0].toUpperCase()}</span>
                      </div>
                      <div>
                        <div className="font-semibold text-[#1a1b22] text-sm">{c.name}</div>
                        <div className="text-[#444653] text-xs">{c.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-[#444653] font-mono">{c.customerId}</td>
                  <td className="px-6 py-4 text-sm text-[#444653]">{c.phoneNumber}</td>
                  <td className="px-6 py-4 text-sm text-[#444653]">{c.internetSpeed || '—'}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold px-2 py-1 rounded ${
                      c.status === 'ACTIVE' ? 'bg-[#d1fae5] text-[#065f46]' :
                      c.status === 'INACTIVE' ? 'bg-[#fee2e2] text-[#991b1b]' :
                      'bg-[#fef3c7] text-[#92400e]'
                    }`}>
                      {c.status || 'ACTIVE'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/customers/${c.customerId}`)}
                        className="text-xs font-semibold text-[#1e40af] hover:underline"
                      >
                        View
                      </button>
                      <span className="text-[#c4c5d5]">|</span>
                      <button
                        onClick={() => navigate(`/invoices/new?customerId=${c.customerId}`)}
                        className="text-xs font-semibold text-[#1e40af] hover:underline"
                      >
                        Invoice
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
