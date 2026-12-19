import { useEffect, useState } from 'react';
import { api, money } from '../api.js';
import { Card, Field } from '../components/ui.jsx';

export default function Catalog() {
  const [tests, setTests] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ code: '', name: '', category: 'Biochemistry', sample_type: 'Serum', price: '', turnaround_hours: 24, description: '' });
  const [message, setMessage] = useState('');

  const load = () => api('/catalog/tests').then((data) => setTests(data.tests));
  useEffect(() => { load(); }, []);

  async function save(event) {
    event.preventDefault();
    try {
      await api('/catalog/tests', { method: 'POST', body: { ...form, price: Number(form.price), turnaround_hours: Number(form.turnaround_hours) } });
      setOpen(false);
      setMessage('Test added to the catalogue.');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Test catalogue</h1>
          <p className="muted">Tests offered by the laboratory, with price, specimen type and turnaround time.</p>
        </div>
        <div className="actions"><button className="btn primary" onClick={() => setOpen(true)}>Add test</button></div>
      </div>

      {message && <div className="alert info">{message}</div>}

      <Card>
        <table className="table">
          <colgroup><col style={{ width: '90px' }} /><col /><col style={{ width: '155px' }} /><col style={{ width: '130px' }} /><col style={{ width: '120px' }} /><col style={{ width: '110px' }} /><col style={{ width: '100px' }} /></colgroup>
          <thead><tr><th>Code</th><th>Test</th><th>Category</th><th>Specimen</th><th className="num">Turnaround</th><th className="num">Price</th><th className="num">Analytes</th></tr></thead>
          <tbody>
            {tests.map((test) => (
              <tr key={test.id}>
                <td className="strong">{test.code}</td>
                <td title={test.name}><span className="strong">{test.name}</span><div className="muted small" title={test.description}>{test.description}</div></td>
                <td>{test.category}</td>
                <td>{test.sample_type}</td>
                <td className="num">{test.turnaround_hours} h</td>
                <td className="num">{money(test.price)}</td>
                <td className="muted num">{test.analytes.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add test</h2>
            <form onSubmit={save} className="form-grid">
              <Field label="Code"><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></Field>
              <Field label="Name"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Category"><input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
              <Field label="Specimen type">
                <select value={form.sample_type} onChange={(e) => setForm({ ...form, sample_type: e.target.value })}>
                  <option>Serum</option><option>Whole Blood</option><option>Urine</option><option>Stool</option><option>Swab</option>
                </select>
              </Field>
              <Field label="Price (EGP)"><input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
              <Field label="Turnaround (hours)"><input type="number" value={form.turnaround_hours} onChange={(e) => setForm({ ...form, turnaround_hours: e.target.value })} /></Field>
              <div className="modal-actions">
                <button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button>
                <button className="btn primary">Save test</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
