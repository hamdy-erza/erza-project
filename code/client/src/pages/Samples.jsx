import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, dateTime } from '../api.js';
import { Card, Status } from '../components/ui.jsx';

const FILTERS = ['all', 'pending', 'collected', 'in_process', 'completed'];
const LABELS = { pending: 'Pending', collected: 'Collected', in_process: 'In process', completed: 'Completed' };

export default function Samples() {
  const [status, setStatus] = useState('all');
  const [samples, setSamples] = useState([]);

  useEffect(() => {
    api(`/lab/samples?status=${status}`).then((data) => setSamples(data.samples));
  }, [status]);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Samples</h1>
          <p className="muted">Specimen register with accession numbers and current status.</p>
        </div>
      </div>

      <div className="tabs">
        {FILTERS.map((filter) => (
          <button key={filter} className={status === filter ? 'tab active' : 'tab'} onClick={() => setStatus(filter)}>
            {filter === 'all' ? 'All samples' : LABELS[filter]}
          </button>
        ))}
      </div>

      <Card>
        <table className="table">
          <colgroup><col style={{ width: '135px' }} /><col /><col style={{ width: '145px' }} /><col style={{ width: '140px' }} /><col /><col style={{ width: '165px' }} /><col style={{ width: '190px' }} /></colgroup>
          <thead><tr><th>Accession</th><th>Patient</th><th>Order</th><th>Specimen</th><th>Tests</th><th>Collected</th><th className="center">Status</th></tr></thead>
          <tbody>
            {samples.map((sample) => (
              <tr key={sample.id}>
                <td className="strong">{sample.accession_no}</td>
                <td>{sample.patient_name}<div className="muted small">{sample.mrn}</div></td>
                <td><Link to={`/orders/${sample.order_id}`}>{sample.order_no}</Link></td>
                <td>{sample.sample_type}</td>
                <td className="muted small wrap"><span className="clamp-2" title={sample.tests}>{sample.tests}</span></td>
                <td className="muted"><span className="date">{dateTime(sample.collected_at)}</span></td>
                <td className="center"><Status value={sample.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {samples.length === 0 && <p className="muted">No samples in this view.</p>}
      </Card>
    </>
  );
}
