import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Icon from './Icon.jsx';
import { LanguageToggle } from '../i18n.jsx';

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'grid', roles: ['reception', 'technician', 'doctor'] },
  { to: '/patients', label: 'Patients', icon: 'users', roles: ['reception', 'doctor'] },
  { to: '/orders', label: 'Orders', icon: 'clipboard', roles: ['reception', 'technician', 'doctor'] },
  { to: '/samples', label: 'Samples', icon: 'drop', roles: ['reception', 'technician', 'doctor'] },
  { to: '/reports', label: 'Reports', icon: 'file', roles: ['technician', 'doctor'] },
  { to: '/billing', label: 'Billing', icon: 'card', roles: ['reception', 'doctor'] },
  { to: '/catalog', label: 'Catalogue', icon: 'flask', roles: ['doctor'] }
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = NAV.filter((item) => item.roles.includes(user.role));
  const initials = user.fullName
    .split(' ')
    .filter((part) => /[A-Za-z]/.test(part) && !/^Dr\.?$/i.test(part))
    .map((part) => part[0])
    .slice(0, 2)
    .join('');

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 3h8M9.5 3v5.5l-4 7.6A1.6 1.6 0 007 18.5h10a1.6 1.6 0 001.5-2.4l-4-7.6V3M8 12h8" />
              </svg>
            </span>
            <div>
              <strong>ERZA</strong>
              <small>Laboratory system</small>
            </div>
          </Link>

          <nav className="topnav">
            {items.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => (isActive ? 'topnav-link active' : 'topnav-link')}>
                <Icon name={item.icon} size={16} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="topbar-user">
            <LanguageToggle />
            <Link className="icon-btn" to="/welcome" title="Public website"><Icon name="globe" /></Link>
            <div className="avatar">{initials}</div>
            <div className="who">
              <strong>{user.fullName}</strong>
              <small>{user.jobTitle}</small>
            </div>
            <button className="icon-btn" title="Sign out" onClick={async () => { await logout(); navigate('/login'); }}>
              <Icon name="logout" />
            </button>
          </div>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
