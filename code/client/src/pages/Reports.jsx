import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, dateTime } from '../api.js';
import { Card } from '../components/ui.jsx';

export default function Reports() {
  const [query, setQuery] = useState('');
  const [reports, setReports] = useState([]);

  useEffect(() => {
    api(`/lab/reports?q=${encodeURIComponent(query)}`).then((data) => setReports(data.reports));
  }, [query]);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Reports</h1>
          <p className="muted">Verified results, ready to print or hand to the patient.</p>
        </div>
        <div className="actions">
          <input className="search" placeholder="Search patient, MRN or order" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      <Card>
        <table className="table">
          <colgroup><col style={{ width: '140px' }} /><col /><col style={{ width: '80px' }} /><col /><col style={{ width: '165px' }} /><col /><col style={{ width: '90px' }} /></colgroup>
          <thead><tr><th>Order</th><th>Patient</th><th className="num">Tests</th><th>Referring doctor</th><th>Verified</th><th>Signed by</th><th className="center"></th></tr></thead>
          <tbody>
            {reports.map((report) => (
              <tr key={report.id}>
                <td className="strong">{report.order_no}</td>
                <td>{report.patient_name}<div className="muted small">{report.mrn}</div></td>
                <td className="num">{report.test_count}</td>
                <td className="muted">{report.doctor_name || '-'}</td>
                <td className="muted"><span className="date">{dateTime(report.verified_at)}</span></td>
                <td className="muted">{report.verified_by_name}</td>
                <td className="center"><Link className="btn small" to={`/reports/${report.id}`}>Open</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {reports.length === 0 && <p className="muted">No reports found.</p>}
      </Card>
    </>
  );
}
