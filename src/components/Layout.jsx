import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { clearToken, getToken } from '../auth';

const navItems = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon },
  { to: '/customers', label: 'Customers', icon: CustomersIcon },
  { to: '/invoices', label: 'Invoices', icon: InvoicesIcon },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
];

function getUsername() {
  try {
    const token = getToken();
    if (!token) return 'Admin';
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.sub || 'Admin';
  } catch {
    return 'Admin';
  }
}

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const username = getUsername();
  const initials = username.slice(0, 2).toUpperCase();

  function handleLogout() {
    clearToken();
    navigate('/login');
  }

  const pageTitle = navItems.find(n =>
    n.to === '/' ? location.pathname === '/' : location.pathname.startsWith(n.to)
  )?.label ?? 'Dashboard';

  return (
    <div className="flex h-screen bg-[#fbf8ff] overflow-hidden">
      {/* Sidebar — hidden on mobile */}
      <aside className="hidden md:flex w-[260px] shrink-0 bg-[#eeedf7] flex-col shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] z-10">
        {/* Brand */}
        <div className="px-6 pt-6 pb-4">
          <div className="text-[#1e40af] font-extrabold text-xl leading-7">WiFi Manager</div>
          <div className="text-[#444653] text-xs font-semibold tracking-[0.6px] mt-1">V2.4.0</div>
        </div>

        {/* User */}
        <div className="px-4 pb-4">
          <div className="flex items-center gap-4 px-4 py-2">
            <div className="w-10 h-10 rounded-xl bg-[#1e40af] flex items-center justify-center shrink-0">
              <span className="text-[#a8b8ff] font-bold text-base">{initials}</span>
            </div>
            <div>
              <div className="font-extrabold text-[#1a1b22] text-base leading-7">{username}</div>
              <div className="text-[#444653] text-xs font-semibold tracking-[0.6px]">Network Manager</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-3 rounded-xl transition-colors text-sm font-semibold ${
                  isActive
                    ? 'bg-[#1e40af] text-white'
                    : 'text-[#444653] hover:bg-[#d0e1fb]'
                }`
              }
            >
              <Icon active={location.pathname === to || (to !== '/' && location.pathname.startsWith(to))} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-6 py-4 text-xs text-[#444653] font-semibold tracking-[0.6px]">v2.4.0</div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-14 md:h-16 bg-[#fbf8ff] flex items-center justify-between px-4 md:px-6 shadow-[0px_1px_1px_rgba(0,0,0,0.05)] shrink-0 z-10">
          <span className="font-bold text-[#00288e] text-lg md:text-xl">{pageTitle}</span>
          <div className="flex items-center gap-2 md:gap-4">
            <button
              onClick={handleLogout}
              className="text-xs font-semibold text-[#444653] hover:text-red-600 px-2 md:px-3 py-2 rounded-lg hover:bg-red-50 transition-colors"
            >
              Sign Out
            </button>
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-[#d0e1fb] border border-[#c4c5d5] flex items-center justify-center overflow-hidden">
              <span className="text-[#1e40af] font-bold text-sm">{initials}</span>
            </div>
          </div>
        </header>

        {/* Page content — extra bottom padding on mobile for tab bar */}
        <main className="flex-1 overflow-auto pb-16 md:pb-0">
          <Outlet />
        </main>
      </div>

      {/* Bottom tab bar — mobile only */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#eeedf7] border-t border-[#c4c5d5] flex z-20">
        {navItems.map(({ to, label, icon: Icon }) => {
          const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className="flex-1 flex flex-col items-center justify-center py-2 gap-1"
            >
              <Icon active={isActive} />
              <span className={`text-[10px] font-semibold ${isActive ? 'text-[#1e40af]' : 'text-[#444653]'}`}>
                {label}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

function DashboardIcon({ active }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
      <rect x="1" y="1" width="6" height="6" rx="1" fill={active ? 'white' : '#444653'} />
      <rect x="11" y="1" width="6" height="6" rx="1" fill={active ? 'white' : '#444653'} />
      <rect x="1" y="11" width="6" height="6" rx="1" fill={active ? 'white' : '#444653'} />
      <rect x="11" y="11" width="6" height="6" rx="1" fill={active ? 'white' : '#444653'} />
    </svg>
  );
}

function CustomersIcon({ active }) {
  return (
    <svg width="22" height="16" viewBox="0 0 22 16" fill="none" className="shrink-0">
      <circle cx="8" cy="5" r="4" fill={active ? 'white' : '#444653'} />
      <path d="M0 16c0-4.418 3.582-8 8-8s8 3.582 8 8" fill={active ? 'white' : '#444653'} />
      <circle cx="17" cy="4" r="3" fill={active ? 'white' : '#444653'} />
      <path d="M14 16c0-3.314 1.343-6 5-6" stroke={active ? 'white' : '#444653'} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function InvoicesIcon({ active }) {
  return (
    <svg width="18" height="20" viewBox="0 0 18 20" fill="none" className="shrink-0">
      <rect x="1" y="1" width="16" height="18" rx="2" stroke={active ? 'white' : '#444653'} strokeWidth="2" />
      <line x1="5" y1="7" x2="13" y2="7" stroke={active ? 'white' : '#444653'} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="5" y1="10" x2="13" y2="10" stroke={active ? 'white' : '#444653'} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="5" y1="13" x2="9" y2="13" stroke={active ? 'white' : '#444653'} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function SettingsIcon({ active }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="shrink-0">
      <circle cx="10" cy="10" r="3" stroke={active ? 'white' : '#444653'} strokeWidth="2" />
      <path d="M10 1v2M10 17v2M1 10h2M17 10h2M3.22 3.22l1.42 1.42M15.36 15.36l1.42 1.42M3.22 16.78l1.42-1.42M15.36 4.64l1.42-1.42"
        stroke={active ? 'white' : '#444653'} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
