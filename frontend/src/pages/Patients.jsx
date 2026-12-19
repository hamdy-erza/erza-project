import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, dateOnly, age } from '../api.js';
import { Card, Field, Status } from '../components/ui.jsx';

const BLANK = { first_name: '', last_name: '', gender: 'Male', date_of_birth: '', phone: '', email: '', address: '', blood_type: '' };

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  const load = () => api(`/patients?q=${encodeURIComponent(query)}`).then((data) => setPatients(data.patients));
  useEffect(() => { load(); }, [query]);

  async function save(event) {
    event.preventDefault();
    setErrors({});
    try {
      await api('/patients', { method: 'POST', body: form });
      setOpen(false);
      setForm(BLANK);
      setMessage('Patient registered.');
      load();
    } catch (err) {
      setErrors(err.fields || {});
      setMessage(err.message);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Patients</h1>
          <p className="muted">Master patient index with visit history.</p>
        </div>
        <div className="actions">
          <input className="search" placeholder="Search name, MRN or phone" value={query} onChange={(e) => setQuery(e.target.value)} />
          <button className="btn primary" onClick={() => setOpen(true)}>Register patient</button>
        </div>
      </div>

      {message && <div className="alert info">{message}</div>}

      <Card>
        <table className="table">
          <colgroup><col style={{ width: '135px' }} /><col /><col style={{ width: '100px' }} /><col style={{ width: '80px' }} /><col style={{ width: '160px' }} /><col style={{ width: '80px' }} /><col style={{ width: '150px' }} /></colgroup>
          <thead><tr><th>MRN</th><th>Patient</th><th>Gender</th><th className="num">Age</th><th>Phone</th><th className="num">Visits</th><th>Last visit</th></tr></thead>
          <tbody>
            {patients.map((patient) => (
              <tr key={patient.id}>
                <td className="muted">{patient.mrn}</td>
                <td><Link to={`/patients/${patient.id}`} className="strong">{`${patient.first_name} ${patient.last_name}`}</Link></td>
                <td>{patient.gender}</td>
                <td className="num">{age(patient.date_of_birth)}</td>
                <td className="muted">{patient.phone}</td>
                <td className="num">{patient.order_count}</td>
                <td className="muted"><span className="date">{dateOnly(patient.last_visit)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {patients.length === 0 && <p className="muted">No patients match this search.</p>}
      </Card>

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Register patient</h2>
            <form onSubmit={save} className="form-grid">
              <Field label="First name" error={errors.first_name}>
                <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
              </Field>
              <Field label="Last name" error={errors.last_name}>
                <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
              </Field>
              <Field label="Gender" error={errors.gender}>
                <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                  <option>Male</option><option>Female</option>
                </select>
              </Field>
              <Field label="Date of birth" error={errors.date_of_birth}>
                <input type="date" value={form.date_of_birth} onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} />
              </Field>
              <Field label="Phone" error={errors.phone}>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </Field>
              <Field label="Email" error={errors.email}>
                <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
              <Field label="Address">
                <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </Field>
              <Field label="Blood type">
                <select value={form.blood_type} onChange={(e) => setForm({ ...form, blood_type: e.target.value })}>
                  <option value="">Unknown</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((type) => <option key={type}>{type}</option>)}
                </select>
              </Field>
              <div className="modal-actions">
                <button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button>
                <button className="btn primary">Save patient</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
