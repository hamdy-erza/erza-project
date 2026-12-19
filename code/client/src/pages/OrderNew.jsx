import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api, money } from '../api.js';
import { Card, Field } from '../components/ui.jsx';

export default function OrderNew() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [tests, setTests] = useState([]);
  const [form, setForm] = useState({ patient_id: params.get('patient') || '', doctor_id: '', priority: 'Routine', clinical_notes: '' });
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/patients?limit=200').then((data) => setPatients(data.patients));
    api('/catalog/doctors').then((data) => setDoctors(data.doctors));
    api('/catalog/tests').then((data) => setTests(data.tests));
  }, []);

  const grouped = useMemo(() => {
    const map = {};
    tests.forEach((test) => { (map[test.category] = map[test.category] || []).push(test); });
    return map;
  }, [tests]);

  const total = tests.filter((test) => selected.includes(test.id)).reduce((sum, test) => sum + test.price, 0);

  function toggle(id) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!form.patient_id) return setError('Select a patient.');
    if (!selected.length) return setError('Select at least one test.');
    setBusy(true);
    try {
      const created = await api('/orders', {
        method: 'POST',
        body: { ...form, patient_id: Number(form.patient_id), doctor_id: form.doctor_id || null, test_ids: selected }
      });
      navigate(`/orders/${created.order.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>New order</h1>
          <p className="muted">Record the doctor's request and select the tests to be performed.</p>
        </div>
      </div>

      <form onSubmit={submit} className="order-layout">
        <div className="order-main">
          <Card title="Patient and requester">
            <div className="form-grid">
              <Field label="Patient">
                <select value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })}>
                  <option value="">Select a patient…</option>
                  {patients.map((patient) => (
                    <option key={patient.id} value={patient.id}>{patient.first_name} {patient.last_name} · {patient.mrn}</option>
                  ))}
                </select>
              </Field>
              <Field label="Referring doctor">
                <select value={form.doctor_id} onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}>
                  <option value="">Walk-in / not specified</option>
                  {doctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.full_name} · {doctor.specialty}</option>)}
                </select>
              </Field>
              <Field label="Priority">
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option>Routine</option><option>Urgent</option>
                </select>
              </Field>
              <Field label="Clinical notes">
                <input value={form.clinical_notes} onChange={(e) => setForm({ ...form, clinical_notes: e.target.value })} placeholder="Reason for request, symptoms, follow-up" />
              </Field>
            </div>
          </Card>

          <Card title="Tests" subtitle="Select one or more tests from the catalogue">
            {Object.entries(grouped).map(([category, list]) => (
              <div className="test-group" key={category}>
                <h3>{category}</h3>
                <div className="test-list">
                  {list.map((test) => (
                    <label key={test.id} className={selected.includes(test.id) ? 'test-item selected' : 'test-item'}>
                      <input type="checkbox" checked={selected.includes(test.id)} onChange={() => toggle(test.id)} />
                      <div>
                        <strong>{test.name}</strong>
                        <small className="muted">{test.code} · {test.sample_type} · {test.turnaround_hours} h turnaround</small>
                      </div>
                      <span className="price">{money(test.price)}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </Card>
        </div>

        <aside className="order-side">
          <Card title="Summary">
            <div className="summary-row"><span>Tests selected</span><strong>{selected.length}</strong></div>
            <div className="summary-row"><span>Total amount</span><strong>{money(total)}</strong></div>
            {error && <div className="alert error">{error}</div>}
            <button className="btn primary block" disabled={busy}>{busy ? 'Creating…' : 'Create order'}</button>
            <p className="muted small">An invoice and the required specimen records are created with the order.</p>
          </Card>
        </aside>
      </form>
    </>
  );
}
