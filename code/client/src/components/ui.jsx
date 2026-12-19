import { dateTime } from '../api.js';
import Icon from './Icon.jsx';

const STATUS_LABELS = {
  requested: 'Awaiting collection',
  collected: 'Sample collected',
  in_process: 'In laboratory',
  resulted: 'Awaiting verification',
  verified: 'Report released',
  cancelled: 'Cancelled',
  pending: 'Pending',
  received: 'Received',
  completed: 'Completed',
  rejected: 'Rejected',
  Unpaid: 'Unpaid',
  'Partially Paid': 'Partially paid',
  Paid: 'Paid'
};

export function Status({ value }) {
  const key = String(value).toLowerCase().replace(/\s+/g, '-');
  return <span className={`badge badge-${key}`}>{STATUS_LABELS[value] || value}</span>;
}

export function Flag({ value }) {
  if (!value || value === 'N') return <span className="flag flag-n">Normal</span>;
  const label = value === 'H' ? 'High' : value === 'L' ? 'Low' : 'Abnormal';
  return <span className={`flag flag-${value.toLowerCase()}`}>{label}</span>;
}

export function Card({ title, subtitle, action, icon, children, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <header className="card-head">
          <div className="card-title">
            {icon && <span className="chip"><Icon name={icon} /></span>}
            <div>
              <h2>{title}</h2>
              {subtitle && <p className="muted small" style={{ marginTop: 3 }}>{subtitle}</p>}
            </div>
          </div>
          {action}
        </header>
      )}
      <div className="card-body">{children}</div>
    </section>
  );
}

export function Field({ label, children, error }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <em className="field-error">{error}</em>}
    </label>
  );
}

export function Empty({ children }) {
  return <div className="empty"><Icon name="search" size={16} />{children}</div>;
}

export function Spinner() {
  return <div className="boot">Loading…</div>;
}

export function Person({ name, meta }) {
  const initials = String(name || '?').split(' ').filter((p) => /[A-Za-z]/.test(p)).map((p) => p[0]).slice(0, 2).join('');
  return (
    <div className="person">
      <span className="initial">{initials}</span>
      <div>
        <span className="strong">{name}</span>
        {meta && <small>{meta}</small>}
      </div>
    </div>
  );
}

export function Timeline({ events }) {
  return (
    <ol className="timeline">
      {events.filter((e) => e.at).map((event, index) => (
        <li key={index}>
          <span className="dot" />
          <div>
            <strong>{event.label}</strong>
            <p className="muted small"><span className="date">{dateTime(event.at)}</span>{event.by ? ` · ${event.by}` : ''}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
