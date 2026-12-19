import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, dateTime, money } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Card, Person, Spinner, Status } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';

const KPIS = [
  { key: 'ordersToday', label: 'Orders today', icon: 'clipboard', delta: true, hint: 'registered today' },
  { key: 'awaitingCollection', label: 'Awaiting collection', icon: 'drop', hint: 'patients at reception' },
  { key: 'inProcess', label: 'In laboratory', icon: 'flask', hint: 'samples on the bench' },
  { key: 'awaitingVerification', label: 'Awaiting verification', icon: 'clock', hint: 'results ready to sign' },
  { key: 'revenueToday', label: 'Collected today', icon: 'wallet', money: true, hint: 'payments recorded' },
  { key: 'outstanding', label: 'Outstanding', icon: 'receipt', money: true, hint: 'unpaid invoices' }
];

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard/summary').then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="alert error">{error}</div>;
  if (!data) return <Spinner />;

  const { kpis, week, recentOrders, worklist } = data;
  const maxOrders = Math.max(...week.map((day) => day.orders), 1);
  const delta = kpis.ordersToday - kpis.ordersYesterday;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Good day, {user.fullName.split(' ').slice(0, 2).join(' ')}</h1>
          <p>Here is what is happening in the laboratory today.</p>
        </div>
        <div className="actions">
          {user.role !== 'technician' && <Link className="btn" to="/orders/new"><Icon name="plus" size={16} />New order</Link>}
          <Link className="btn primary" to="/orders">Open worklist<Icon name="arrowRight" size={16} /></Link>
        </div>
      </div>

      <div className="kpi-grid">
        {KPIS.map((item) => (
          <div className="kpi" key={item.key}>
            <div className="kpi-top">
              <span className="kpi-icon"><Icon name={item.icon} size={20} /></span>
            </div>
            <span className="label">{item.label}</span>
            <strong>{item.money ? money(kpis[item.key]) : kpis[item.key]}</strong>
            {item.delta
              ? <small className={delta >= 0 ? 'up' : 'down'}>{delta >= 0 ? '+' : ''}{delta} vs yesterday</small>
              : <small>{item.hint}</small>}
          </div>
        ))}
      </div>

      <div className="grid-2">
        <Card title="Orders this week" subtitle="Daily order volume" icon="chart">
          <div className="chart">
            {week.map((day) => (
              <div className="chart-col" key={day.date}>
                <div className="chart-bar" style={{ height: `${Math.max((day.orders / maxOrders) * 100, 4)}%` }} title={`${day.orders} orders`}>
                  <span>{day.orders}</span>
                </div>
                <small>{new Date(day.date).toLocaleDateString('en-GB', { weekday: 'short' })}</small>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Laboratory worklist"
          subtitle="Specimens waiting for attention"
          icon="activity"
          action={<Link className="link" to="/samples">All samples<Icon name="arrowRight" size={16} /></Link>}
        >
          {worklist.length === 0 && <p className="muted">Nothing waiting. The bench is clear.</p>}
          <ul className="list">
            {worklist.map((order) => (
              <li key={order.id}>
                <div>
                  <Link to={`/orders/${order.id}`} className="strong">{order.patient_name}</Link>
                  <small>{order.order_no} · {order.sample_types}</small>
                </div>
                <div className="list-end">
                  {order.priority === 'Urgent' && <span className="tag urgent">Urgent</span>}
                  <Status value={order.status} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Recent orders" icon="clipboard" action={<Link className="link" to="/orders">View all<Icon name="arrowRight" size={16} /></Link>}>
        <table className="table">
          <colgroup><col style={{ width: '150px' }} /><col /><col style={{ width: '80px' }} /><col style={{ width: '200px' }} /><col style={{ width: '190px' }} /></colgroup>
          <thead><tr><th>Order</th><th>Patient</th><th className="num">Tests</th><th>Created</th><th className="center">Status</th></tr></thead>
          <tbody>
            {recentOrders.map((order) => (
              <tr key={order.id}>
                <td><Link to={`/orders/${order.id}`} className="strong">{order.order_no}</Link></td>
                <td><Person name={order.patient_name} meta={order.mrn} /></td>
                <td className="num">{order.test_count}</td>
                <td className="muted"><span className="date">{dateTime(order.created_at)}</span></td>
                <td className="center"><Status value={order.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
