import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, dateOnly, dateTime, money, age } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Card, Flag, Status, Timeline } from '../components/ui.jsx';

export default function OrderDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [paying, setPaying] = useState(false);
  const [payment, setPayment] = useState({ amount: '', method: 'Cash', reference: '' });

  const load = () => api(`/orders/${id}`).then(setData).catch((err) => setError(err.message));
  useEffect(() => { load(); }, [id]);

  async function action(path, message) {
    setNotice('');
    try {
      const updated = await api(`/orders/${id}/${path}`, { method: 'POST', body: {} });
      setData(updated);
      setNotice(message);
    } catch (err) {
      setNotice(err.message);
    }
  }

  async function submitPayment(event) {
    event.preventDefault();
    try {
      await api(`/billing/invoices/${data.order.id}/payments`, {
        method: 'POST',
        body: { amount: Number(payment.amount), method: payment.method, reference: payment.reference }
      });
      setPaying(false);
      setPayment({ amount: '', method: 'Cash', reference: '' });
      await load();
      setNotice('Payment recorded.');
    } catch (err) {
      setNotice(err.message);
    }
  }

  if (error) return <div className="alert error">{error}</div>;
  if (!data) return <div className="boot">Loading…</div>;

  const { order, items, samples } = data;
  const canCollect = order.status === 'requested' && ['reception', 'technician'].includes(user.role);
  const canReceive = order.status === 'collected' && ['technician', 'doctor'].includes(user.role);
  const canEnter = ['collected', 'in_process'].includes(order.status) && user.role === 'technician';
  const canVerify = order.status === 'resulted' && user.role === 'doctor';
  const canRegenerate = ['collected', 'in_process', 'resulted'].includes(order.status) && ['doctor', 'technician', 'reception'].includes(user.role);
  const canReset = order.status !== 'requested' && ['doctor', 'reception'].includes(user.role);
  const balance = order.invoice_total - order.invoice_paid;
  const canPay = balance > 0 && ['reception', 'doctor'].includes(user.role);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="muted small"><Link to="/orders">Orders</Link> / {order.order_no}</p>
          <h1>{order.first_name} {order.last_name} <span className="muted">· {order.mrn}</span></h1>
          <p className="muted">
            {order.gender} · {age(order.date_of_birth)} · {order.test_count ?? items.length} {(order.test_count ?? items.length) === 1 ? 'test' : 'tests'} · created <span className="date">{dateTime(order.created_at)}</span>
          </p>
        </div>
        <div className="actions">
          {order.priority === 'Urgent' && <span className="tag urgent">Urgent</span>}
          <Status value={order.status} />
          {order.status === 'verified' && <Link className="btn" to={`/reports/${order.id}`}>Open report</Link>}
          {canEnter && <Link className="btn primary" to={`/orders/${order.id}/results`}>Enter results</Link>}
          {canCollect && (
            <button
              className="btn primary"
              onClick={() => action('collect', 'Sample collection confirmed. The results are ready for the doctor to approve.')}
            >
              Confirm sample collection
            </button>
          )}
          {canReceive && <button className="btn primary" onClick={() => action('receive', 'Specimens received in the laboratory.')}>Receive in laboratory</button>}
          {canVerify && <button className="btn primary" onClick={() => action('verify', 'Results verified and the report released to the patient.')}>Approve and release</button>}
          {canRegenerate && <button className="btn" onClick={() => action('demo-results', 'New values generated for this case.')}>Regenerate results</button>}
          {canReset && <button className="btn" onClick={() => action('reset', 'Case reset: the order is back at the booking step.')}>Reset case</button>}
        </div>
      </div>

      {notice && <div className="alert info">{notice}</div>}

      <ol className="case-steps">
        {[
          { key: 'booked', label: 'Booked', done: true },
          { key: 'collected', label: 'Sample collected', done: ['collected', 'in_process', 'resulted', 'verified'].includes(order.status) },
          { key: 'resulted', label: 'Results ready', done: ['resulted', 'verified'].includes(order.status) },
          { key: 'verified', label: 'Doctor approved', done: order.status === 'verified' },
          { key: 'patient', label: 'Visible to the patient', done: order.status === 'verified' }
        ].map((step) => (
          <li key={step.key} className={step.done ? 'case-step done' : 'case-step'}>
            <span className="case-dot" />
            {step.label}
          </li>
        ))}
      </ol>

      <div className="order-layout">
        <div className="order-main">
          <Card title="Requested tests" subtitle={order.clinical_notes || 'No clinical notes recorded.'}>
            {items.map((item) => (
              <div className="result-block" key={item.id}>
                <header>
                  <div>
                    <strong>{item.test_name}</strong>
                    <small className="muted">{item.test_code} · {item.sample_type}</small>
                  </div>
                  <span className={`badge ${item.status === 'resulted' ? 'badge-resulted' : 'badge-pending'}`}>
                    {item.status === 'resulted' ? 'Resulted' : 'Pending'}
                  </span>
                </header>
                {item.results.length > 0 ? (
                  <table className="table compact">
                    <colgroup><col /><col style={{ width: '195px' }} /><col style={{ width: '200px' }} /><col style={{ width: '110px' }} /></colgroup>
          <thead><tr><th>Analyte</th><th className="num">Result</th><th>Reference range</th><th className="center">Flag</th></tr></thead>
                    <tbody>
                      {item.results.map((result) => (
                        <tr key={result.id}>
                          <td>{result.analyte_name}</td>
                          <td className="strong num">{result.value} <span className="muted small">{result.analyte_unit || ''}</span></td>
                          <td className="muted">{result.ref_range}</td>
                          <td className="center"><Flag value={result.flag} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="muted small">No results entered yet.</p>
                )}
              </div>
            ))}
          </Card>
        </div>

        <aside className="order-side">
          <Card title="Specimen tracking">
            <ul className="samples">
              {samples.map((sample) => (
                <li key={sample.id}>
                  <div>
                    <strong>{sample.sample_type}</strong>
                    <small className="muted">{sample.accession_no}</small>
                  </div>
                  <Status value={sample.status} />
                </li>
              ))}
            </ul>
            <Timeline
              events={[
                { label: 'Order created', at: order.created_at, by: order.created_by_name },
                { label: 'Sample collected', at: order.collected_at },
                { label: 'Results verified', at: order.verified_at, by: order.verified_by_name }
              ]}
            />
          </Card>

          <Card title="Billing">
            <div className="summary-row"><span>Invoice</span><strong>{order.invoice_no}</strong></div>
            <div className="summary-row"><span>Total</span><strong>{money(order.invoice_total)}</strong></div>
            <div className="summary-row"><span>Paid</span><strong>{money(order.invoice_paid)}</strong></div>
            <div className="summary-row"><span>Balance</span><strong>{money(balance)}</strong></div>
            <div className="summary-row"><span>Status</span><Status value={order.invoice_status} /></div>
            {canPay && <button className="btn block" onClick={() => setPaying(true)}>Record payment</button>}
          </Card>

          <Card title="Referring doctor">
            <p className="strong">{order.doctor_name || 'Walk-in'}</p>
            <p className="muted small">{order.doctor_specialty || ''}{order.doctor_clinic ? ` · ${order.doctor_clinic}` : ''}</p>
          </Card>
        </aside>
      </div>

      {paying && (
        <div className="modal-backdrop" onClick={() => setPaying(false)}>
          <div className="modal narrow" onClick={(e) => e.stopPropagation()}>
            <h2>Record payment</h2>
            <p className="muted small">Outstanding balance: {money(balance)}</p>
            <form onSubmit={submitPayment} className="form-grid">
              <label className="field"><span>Amount (EGP)</span>
                <input type="number" step="0.01" min="0" value={payment.amount} onChange={(e) => setPayment({ ...payment, amount: e.target.value })} />
              </label>
              <label className="field"><span>Method</span>
                <select value={payment.method} onChange={(e) => setPayment({ ...payment, method: e.target.value })}>
                  <option>Cash</option><option>Card</option><option>Bank Transfer</option><option>Insurance</option>
                </select>
              </label>
              <label className="field"><span>Reference</span>
                <input value={payment.reference} onChange={(e) => setPayment({ ...payment, reference: e.target.value })} placeholder="Receipt or transaction number" />
              </label>
              <div className="modal-actions">
                <button type="button" className="btn" onClick={() => setPaying(false)}>Cancel</button>
                <button className="btn primary">Save payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
