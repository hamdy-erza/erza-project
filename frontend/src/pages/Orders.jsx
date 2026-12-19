import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, dateTime, money } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Card, Status } from '../components/ui.jsx';

const FILTERS = [
  { key: 'all', label: 'All orders' },
  { key: 'requested', label: 'Awaiting collection' },
  { key: 'collected', label: 'Collected' },
  { key: 'in_process', label: 'In laboratory' },
  { key: 'resulted', label: 'Awaiting verification' },
  { key: 'verified', label: 'Released' }
];

export default function Orders() {
  const { user } = useAuth();
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api(`/orders?status=${status}&q=${encodeURIComponent(query)}`).then((data) => setOrders(data.orders));
  }, [status, query]);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Orders</h1>
          <p className="muted">Every test request and where it stands.</p>
        </div>
        <div className="actions">
          <input className="search" placeholder="Search order, patient or MRN" value={query} onChange={(e) => setQuery(e.target.value)} />
          {user.role !== 'technician' && <Link className="btn primary" to="/orders/new">New order</Link>}
        </div>
      </div>

      <div className="tabs">
        {FILTERS.map((filter) => (
          <button key={filter.key} className={status === filter.key ? 'tab active' : 'tab'} onClick={() => setStatus(filter.key)}>
            {filter.label}
          </button>
        ))}
      </div>

      <Card>
        <table className="table">
          <colgroup><col style={{ width: '200px' }} /><col /><col style={{ width: '88px' }} /><col style={{ width: '160px' }} /><col style={{ width: '140px' }} /><col style={{ width: '150px' }} /><col style={{ width: '185px' }} /></colgroup>
          <thead><tr><th>Order</th><th>Patient</th><th className="num">Tests</th><th>Created</th><th className="num">Amount</th><th className="center">Billing</th><th className="center">Status</th></tr></thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link to={`/orders/${order.id}`} className="strong">{order.order_no}</Link>
                  {order.priority === 'Urgent' && <span className="tag urgent">Urgent</span>}
                </td>
                <td>{order.patient_name}<div className="muted small">{order.mrn}</div></td>
                <td className="num">{order.test_count}</td>
                <td className="muted"><span className="date">{dateTime(order.created_at)}</span></td>
                <td className="num">{money(order.total_amount)}</td>
                <td className="center"><Status value={order.invoice_status} /></td>
                <td className="center"><Status value={order.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="muted">No orders in this view.</p>}
      </Card>
    </>
  );
}
