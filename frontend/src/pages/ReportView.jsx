import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, dateOnly, dateTime, age } from '../api.js';
import { Flag } from '../components/ui.jsx';

export default function ReportView() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api(`/orders/${id}/report`).then(setReport).catch((err) => setError(err.message)); }, [id]);

  if (error) return <div className="report-shell"><div className="alert error">{error}</div><Link className="btn" to={`/orders/${id}`}>Back to order</Link></div>;
  if (!report) return <div className="boot">Loading…</div>;

  return (
    <div className="report-shell">
      <div className="report-toolbar">
        <Link className="btn" to={`/orders/${id}`}>Back to order</Link>
        <button className="btn primary" onClick={() => window.print()}>Print report</button>
      </div>

      <article className="report">
        <header className="report-head">
          <div>
            <h1>{report.lab.name}</h1>
            <p>{report.lab.address}</p>
            <p>{report.lab.phone} · {report.lab.email}</p>
          </div>
          <div className="report-meta">
            <span>Laboratory report</span>
            <strong>{report.order.order_no}</strong>
          </div>
        </header>

        <section className="report-patient">
          <div><span>Patient</span><strong>{report.patient.name}</strong></div>
          <div><span>MRN</span><strong>{report.patient.mrn}</strong></div>
          <div><span>Gender / Age</span><strong>{report.patient.gender} / {age(report.patient.date_of_birth)}</strong></div>
          <div><span>Date of birth</span><strong><span className="date">{dateOnly(report.patient.date_of_birth)}</span></strong></div>
          <div><span>Requested by</span><strong>{report.order.doctor_name || 'Walk-in'}</strong></div>
          <div><span>Collected</span><strong><span className="date">{dateTime(report.order.collected_at)}</span></strong></div>
        </section>

        {report.items.map((item) => (
          <section className="report-test" key={item.test_code}>
            <h2>{item.test_name} <small>{item.sample_type}{item.accession_no ? ` · ${item.accession_no}` : ''}</small></h2>
            <table>
              <thead><tr><th>Test</th><th>Result</th><th>Unit</th><th>Reference range</th><th>Flag</th></tr></thead>
              <tbody>
                {item.results.map((result) => (
                  <tr key={result.name} className={result.flag !== 'N' ? 'abnormal' : ''}>
                    <td>{result.name}</td>
                    <td className="value">{result.value}</td>
                    <td>{result.unit || '-'}</td>
                    <td>{result.ref_range}</td>
                    <td><Flag value={result.flag} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}

        <footer className="report-foot">
          <div>
            <span>Verified by</span>
            <strong>{report.verifiedBy}</strong>
            <small><span className="date">{dateTime(report.verifiedAt)}</span></small>
          </div>
          <div className="signature">
            <span>Signature</span>
            <div className="sign-line" />
          </div>
          <p className="report-note">
            Results relate only to the specimen received. Please contact the laboratory for any clarification.
          </p>
        </footer>
      </article>
    </div>
  );
}
