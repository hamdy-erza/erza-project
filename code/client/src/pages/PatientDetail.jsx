import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, dateOnly, dateTime, age, money } from '../api.js';
import { Card, Spinner, Status } from '../components/ui.jsx';

export default function PatientDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api(`/patients/${id}`).then(setData).catch((err) => setError(err.message)); }, [id]);
  if (error) return <div className="alert error">{error}</div>;
  if (!data) return <Spinner />;

  const { patient, orders } = data;
  return (
    <>
      <div className="page-head">
        <div>
          <p className="muted small"><Link to="/patients">Patients</Link> / {patient.mrn}</p>
          <h1>{patient.first_name} {patient.last_name}</h1>
          <p className="muted">{patient.gender} · {age(patient.date_of_birth)} · {patient.blood_type || 'Blood type unknown'}</p>
        </div>
        <div className="actions">
          <Link className="btn primary" to={`/orders/new?patient=${patient.id}`}>New order</Link>
        </div>
      </div>

      <div className="grid-2">
        <Card title="Demographics">
          <dl className="details">
            <div><dt>Medical record number</dt><dd>{patient.mrn}</dd></div>
            <div><dt>Date of birth</dt><dd><span className="date">{dateOnly(patient.date_of_birth)}</span></dd></div>
            <div><dt>Phone</dt><dd>{patient.phone || '-'}</dd></div>
            <div><dt>Email</dt><dd>{patient.email || '-'}</dd></div>
            <div><dt>Address</dt><dd>{patient.address || '-'}</dd></div>
            <div><dt>National ID</dt><dd>{patient.national_id || '-'}</dd></div>
          </dl>
        </Card>
        <Card title="Visit summary">
          <dl className="details">
            <div><dt>Total visits</dt><dd>{orders.length}</dd></div>
            <div><dt>Registered</dt><dd><span className="date">{dateOnly(patient.created_at)}</span></dd></div>
            <div><dt>Last visit</dt><dd>{orders[0] ? dateOnly(orders[0].created_at) : '-'}</dd></div>
          </dl>
        </Card>
      </div>

      <Card title="Visit history">
        <table className="table">
          <colgroup><col style={{ width: '150px' }} /><col style={{ width: '170px' }} /><col /><col /><col style={{ width: '120px' }} /><col style={{ width: '190px' }} /></colgroup>
          <thead><tr><th>Order</th><th>Date</th><th>Tests</th><th>Referring doctor</th><th className="num">Total</th><th className="center">Status</th></tr></thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td><Link to={`/orders/${order.id}`} className="strong">{order.order_no}</Link></td>
                <td className="muted"><span className="date">{dateTime(order.created_at)}</span></td>
                <td>{order.tests}</td>
                <td>{order.doctor_name || '-'}</td>
                <td className="num">{money(order.total_amount)}</td>
                <td className="center"><Status value={order.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="muted">No visits recorded yet.</p>}
      </Card>
    </>
  );
}
