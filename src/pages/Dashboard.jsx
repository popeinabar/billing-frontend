import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getCustomers().catch(() => []),
      api.getInvoices().catch(() => []),
    ]).then(([c, i]) => {
      setCustomers(c);
      setInvoices(i);
      setLoading(false);
    });
  }, []);

  const totalCustomers = customers.length;
  const activeCustomers = customers.filter(c => c.status === 'ACTIVE').length;
  const pendingInvoices = invoices.filter(i => !i.status || i.status === 'PENDING' || i.status === 'OVERDUE').length;
  const paidInvoices = invoices.filter(i => i.status === 'PAID').length;
  const monthlyRevenue = invoices
    .filter(i => i.status === 'PAID')
    .reduce((sum, i) => sum + (parseFloat(i.finalAmount) || 0), 0)
    .toFixed(2);

  const recentInvoices = [...invoices]
    .sort((a, b) => new Date(b.invoiceDate) - new Date(a.invoiceDate))
    .slice(0, 3);

  return (
    <div className="p-4 md:p-8 relative min-h-full">
      {/* Header */}
      <div className="mb-8">
        <div className="text-xs font-semibold tracking-[0.6px] text-[#444653] uppercase mb-2">
          Operational Overview
        </div>
        <h1 className="text-[#1a1b22] font-extrabold text-2xl md:text-4xl">
          {loading ? 'Loading...' : `Monthly Revenue: Rs.${monthlyRevenue}`}
        </h1>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-6 md:mb-8">
        <StatCard
          label="Total Customers"
          value={loading ? '—' : totalCustomers}
          badge="+12%"
          badgeColor="bg-[#d0e1fb] text-[#1e40af]"
          icon={<PeopleIcon />}
          highlight={false}
        />
        <StatCard
          label="Active Customers"
          value={loading ? '—' : activeCustomers}
          badge="Online"
          badgeColor="bg-[#d1fae5] text-[#065f46]"
          icon={<WifiIcon />}
          highlight={true}
        />
        <StatCard
          label="Paid Invoices"
          value={loading ? '—' : paidInvoices}
          badge="Paid"
          badgeColor="bg-[#d1fae5] text-[#065f46]"
          icon={<PaidIcon />}
          highlight={false}
        />
        <StatCard
          label="Pending Payments"
          value={loading ? '—' : pendingInvoices}
          badge={pendingInvoices > 0 ? 'Alert' : 'Clear'}
          badgeColor={pendingInvoices > 0 ? 'bg-[#fee2e2] text-[#991b1b]' : 'bg-[#d1fae5] text-[#065f46]'}
          icon={<AlertIcon />}
          highlight={false}
        />
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* Quick Actions */}
        <div>
          <h2 className="text-[#1a1b22] font-bold text-xl mb-4">Quick Actions</h2>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate('/invoices/new')}
              className="flex items-center gap-4 bg-[#1e40af] text-white px-6 py-4 rounded-xl font-bold text-base hover:bg-[#1d3a9e] transition-colors"
            >
              <InvoiceIcon />
              Create New Invoice
            </button>
            <button
              onClick={() => navigate('/customers/new')}
              className="flex items-center gap-4 bg-white border border-[#c4c5d5] text-[#1e40af] px-6 py-4 rounded-xl font-bold text-base hover:bg-[#f0f4ff] transition-colors"
            >
              <AddPersonIcon />
              Add New Customer
            </button>
            <div className="bg-white border border-[#c4c5d5] rounded-xl px-6 py-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[#444653] text-sm font-semibold">Bills Generated (This Month)</span>
                <span className="text-[#1e40af] font-bold">{loading ? '—' : invoices.length}</span>
              </div>
              <div className="h-2 bg-[#e5e7eb] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1e40af] rounded-full transition-all"
                  style={{ width: `${Math.min((invoices.length / 100) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-[#c4c5d5] rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e7eb]">
            <h2 className="text-[#1a1b22] font-bold text-xl">Recent Activity</h2>
            <button
              onClick={() => navigate('/invoices')}
              className="text-[#1e40af] text-sm font-semibold hover:underline"
            >
              View All
            </button>
          </div>
          <div>
            {loading ? (
              <div className="px-6 py-8 text-center text-[#444653]">Loading...</div>
            ) : recentInvoices.length === 0 ? (
              <div className="px-6 py-8 text-center text-[#444653]">No recent activity</div>
            ) : (
              recentInvoices.map((inv, i) => (
                <ActivityItem key={inv.invoiceNumber || i} invoice={inv} />
              ))
            )}
          </div>
        </div>
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate('/invoices/new')}
        className="fixed bottom-20 md:bottom-10 right-5 md:right-10 w-12 h-12 md:w-14 md:h-14 bg-[#1e40af] text-white rounded-xl shadow-2xl flex items-center justify-center hover:bg-[#1d3a9e] transition-colors z-50"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M9 1v16M1 9h16" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
        </svg>
      </button>
    </div>
  );
}

function StatCard({ label, value, badge, badgeColor, icon, highlight }) {
  return (
    <div className={`bg-white rounded-2xl p-4 md:p-6 border ${highlight ? 'border-[#1e40af]' : 'border-[#c4c5d5]'} flex flex-col justify-between h-36 md:h-40`}>
      <div className="flex items-start justify-between">
        <div className="text-[#1e40af]">{icon}</div>
        <span className={`text-xs font-bold px-2 py-1 rounded ${badgeColor}`}>{badge}</span>
      </div>
      <div>
        <div className="text-[#444653] text-sm font-semibold mb-1">{label}</div>
        <div className="text-[#1a1b22] font-extrabold text-4xl">{value}</div>
      </div>
    </div>
  );
}

function ActivityItem({ invoice }) {
  return (
    <div className="flex items-center justify-between px-6 py-5 border-t border-[rgba(196,197,213,0.3)]">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-[#eff6ff] flex items-center justify-center shrink-0">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <rect x="1" y="1" width="16" height="16" rx="2" stroke="#1e40af" strokeWidth="1.5"/>
            <line x1="4" y1="6" x2="14" y2="6" stroke="#1e40af" strokeWidth="1.2" strokeLinecap="round"/>
            <line x1="4" y1="9" x2="14" y2="9" stroke="#1e40af" strokeWidth="1.2" strokeLinecap="round"/>
            <line x1="4" y1="12" x2="9" y2="12" stroke="#1e40af" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
        </div>
        <div>
          <div className="text-[#1a1b22] text-base">Invoice <strong>{invoice.invoiceNumber}</strong> generated</div>
          <div className="text-[#505f76] text-xs font-semibold tracking-[0.6px]">{invoice.invoiceDate}</div>
        </div>
      </div>
      <span className={`text-xs font-bold px-2 py-1 rounded ${
        invoice.status === 'PAID' ? 'bg-[rgba(30,64,175,0.1)] text-[#1e40af]' :
        invoice.status === 'PENDING' ? 'bg-[#fff7ed] text-[#92400e]' :
        'bg-[#fee2e2] text-[#991b1b]'
      }`}>
        {invoice.status || 'Generated'}
      </span>
    </div>
  );
}

function PaidIcon() {
  return (
    <svg width="26" height="20" viewBox="0 0 26 20" fill="none">
      <rect x="1" y="3" width="24" height="16" rx="2" stroke="#1e40af" strokeWidth="2"/>
      <circle cx="13" cy="11" r="3" fill="#1e40af"/>
      <path d="M5 11h2M19 11h2" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M4 7h18" stroke="#1e40af" strokeWidth="1.5"/>
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg width="28" height="20" viewBox="0 0 28 20" fill="none">
      <circle cx="10" cy="6" r="5" fill="#1e40af"/>
      <path d="M0 20c0-5.523 4.477-10 10-10s10 4.477 10 10" fill="#1e40af"/>
      <circle cx="22" cy="5" r="4" fill="#93c5fd"/>
      <path d="M18 20c0-4.418 1.8-7 6-7" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function WifiIcon() {
  return (
    <svg width="25" height="18" viewBox="0 0 25 18" fill="none">
      <path d="M12.5 14a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" fill="#1e40af"/>
      <path d="M8 10.5a6.5 6.5 0 0 1 9 0" stroke="#1e40af" strokeWidth="2" strokeLinecap="round"/>
      <path d="M4 7a11 11 0 0 1 17 0" stroke="#1e40af" strokeWidth="2" strokeLinecap="round"/>
      <path d="M1 3.5A15.5 15.5 0 0 1 24 3.5" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg width="28" height="20" viewBox="0 0 28 20" fill="none">
      <rect x="1" y="4" width="20" height="14" rx="2" stroke="#1e40af" strokeWidth="2"/>
      <path d="M7 11h8M11 8v6" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="23" cy="5" r="4" fill="#ef4444"/>
      <path d="M23 3v2.5M23 7h.01" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
    </svg>
  );
}

function InvoiceIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="1" y="1" width="16" height="16" rx="2" stroke="white" strokeWidth="1.8"/>
      <line x1="4" y1="6" x2="14" y2="6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="4" y1="9" x2="14" y2="9" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="4" y1="12" x2="9" y2="12" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function AddPersonIcon() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" fill="none">
      <circle cx="8" cy="5" r="4" fill="#1e40af"/>
      <path d="M0 18c0-4.418 3.582-8 8-8s8 3.582 8 8" fill="#1e40af"/>
      <path d="M17 4v7M13.5 7.5h7" stroke="#1e40af" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}
