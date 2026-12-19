import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { Card } from '../components/ui.jsx';

export default function ResultsEntry() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [values, setValues] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api(`/orders/${id}`).then((payload) => {
      setData(payload);
      const initial = {};
      payload.items.forEach((item) => item.results.forEach((result) => { initial[result.analyte_id] = result.value; }));
      setValues(initial);
    }).catch((err) => setMessage(err.message));
  }, [id]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    const items = data.items.map((item) => ({
      item_id: item.id,
      values: item.analyte_ids.map((analyteId) => ({ analyte_id: analyteId, value: values[analyteId] ?? '' }))
    }));
    try {
      await api(`/orders/${id}/results`, { method: 'POST', body: { items } });
      navigate(`/orders/${id}`);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!data) return <div className="boot">Loading…</div>;

  return (
    <>
      <div className="page-head">
        <div>
          <p className="muted small">Order {data.order.order_no}</p>
          <h1>Enter results</h1>
          <p className="muted">{data.order.first_name} {data.order.last_name} · {data.order.mrn}</p>
        </div>
      </div>

      {message && <div className="alert error">{message}</div>}

      <form onSubmit={submit}>
        {data.items.map((item) => (
          <Card key={item.id} title={item.test_name} subtitle={`${item.test_code} · ${item.sample_type}`}>
            <table className="table compact">
              <colgroup><col /><col style={{ width: '220px' }} /><col style={{ width: '180px' }} /><col style={{ width: '120px' }} /></colgroup>
          <thead><tr><th>Analyte</th><th>Reference range</th><th className="center">Result</th><th>Unit</th></tr></thead>
              <tbody>
                {item.analytes.map((analyte) => (
                  <tr key={analyte.id}>
                    <td>{analyte.name}</td>
                    <td className="muted">
                      {analyte.ref_low != null && analyte.ref_high != null
                        ? `${analyte.ref_low} - ${analyte.ref_high}`
                        : analyte.ref_text}
                    </td>
                    <td className="center">
                      <input
                        className="result-input"
                        value={values[analyte.id] ?? ''}
                        onChange={(e) => setValues({ ...values, [analyte.id]: e.target.value })}
                        placeholder="Value"
                      />
                    </td>
                    <td className="muted">{analyte.unit || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        ))}
        <div className="form-actions">
          <button type="button" className="btn" onClick={() => navigate(`/orders/${id}`)}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save results'}</button>
        </div>
      </form>
    </>
  );
}
