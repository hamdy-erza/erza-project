import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, dateTime, money } from '../api.js';
import { Card, Field, Status } from '../components/ui.jsx';

export default function Billing() {
  const [summary, setSummary] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [paying, setPaying] = useState(null);
  const [form, setForm] = useState({ amount: '', method: 'Cash', reference: '' });
  const [message, setMessage] = useState('');

  const load = () => {
    api('/billing/summary').then((data) => setSummary(data.summary));
    api(`/billing/invoices?status=${status}&q=${encodeURIComponent(query)}`).then((data) => setInvoices(data.invoices));
  };
  useEffect(() => { load(); }, [status, query]);

  async function submit(event) {
    event.preventDefault();
    try {
      await api(`/billing/invoices/${paying.id}/payments`, { method: 'POST', body: { ...form, amount: Number(form.amount) } });
      setPaying(null);
      setForm({ amount: '', method: 'Cash', reference: '' });
      setMessage('Payment recorded.');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Billing</h1>
          <p className="muted">Invoices, payments and outstanding balances.</p>
        </div>
        <div className="actions">
          <input className="search" placeholder="Search invoice or patient" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {message && <div className="alert info">{message}</div>}

      {summary && (
        <div className="kpi-grid four">
          <div className="kpi"><span>Billed</span><strong>{money(summary.billed)}</strong><small className="muted">all invoices</small></div>
          <div className="kpi"><span>Collected</span><strong>{money(summary.collected)}</strong><small className="muted">payments received</small></div>
          <div className="kpi"><span>Outstanding</span><strong>{money(summary.outstanding)}</strong><small className="muted">still to collect</small></div>
          <div className="kpi"><span>Open invoices</span><strong>{summary.unpaid + summary.partiallyPaid}</strong><small className="muted">{summary.unpaid} unpaid · {summary.partiallyPaid} partial</small></div>
        </div>
      )}

      <div className="tabs">
        {['all', 'Unpaid', 'Partially Paid', 'Paid'].map((filter) => (
          <button key={filter} className={status === filter ? 'tab active' : 'tab'} onClick={() => setStatus(filter)}>
            {filter === 'all' ? 'All invoices' : filter}
          </button>
        ))}
      </div>

      <Card>
        <table className="table">
          <colgroup><col style={{ width: '130px' }} /><col /><col style={{ width: '145px' }} /><col style={{ width: '120px' }} /><col style={{ width: '125px' }} /><col style={{ width: '115px' }} /><col style={{ width: '165px' }} /><col style={{ width: '90px' }} /></colgroup>
          <thead><tr><th>Invoice</th><th>Patient</th><th>Order</th><th className="num">Total</th><th className="num">Paid</th><th className="num">Balance</th><th className="center">Status</th><th className="center"></th></tr></thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id}>
                <td className="strong">{invoice.invoice_no}</td>
                <td>{invoice.patient_name}<div className="muted small">{invoice.mrn}</div></td>
                <td><Link to={`/orders/${invoice.order_id}`}>{invoice.order_no}</Link></td>
                <td className="num">{money(invoice.total)}</td>
                <td className="num">{money(invoice.paid)}</td>
                <td className="num">{money(invoice.total - invoice.paid)}</td>
                <td className="center"><Status value={invoice.status} /></td>
                <td className="center">
                  {invoice.status !== 'Paid' && (
                    <button className="btn small" onClick={() => { setPaying(invoice); setForm({ ...form, amount: (invoice.total - invoice.paid).toFixed(2) }); }}>
                      Pay
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {invoices.length === 0 && <p className="muted">No invoices in this view.</p>}
      </Card>

      {paying && (
        <div className="modal-backdrop" onClick={() => setPaying(null)}>
          <div className="modal narrow" onClick={(e) => e.stopPropagation()}>
            <h2>Record payment · {paying.invoice_no}</h2>
            <form onSubmit={submit} className="form-grid">
              <Field label="Amount (EGP)"><input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
              <Field label="Method">
                <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
                  <option>Cash</option><option>Card</option><option>Bank Transfer</option><option>Insurance</option>
                </select>
              </Field>
              <Field label="Reference"><input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} /></Field>
              <div className="modal-actions">
                <button type="button" className="btn" onClick={() => setPaying(null)}>Cancel</button>
                <button className="btn primary">Save payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
