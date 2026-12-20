/**
 * LabReport
 * ---------
 * One released result, laid out the way a laboratory report is printed: the
 * lockup and the laboratory's own details across the top, a rule, the visit
 * and the timestamps in two columns, then the values in a table grouped by
 * the test they belong to. A value outside its range carries an H or an L and
 * a tinted row, so it can be spotted at a glance.
 *
 * The document itself is always in English, whatever language the site is
 * set to: a result is read next to other laboratories' results and against
 * printed ranges, and those are written in English. Only the page around it
 * follows the language switch.
 */
import { useEffect, useState } from 'react';
import Lockup from './Lockup.jsx';
import { latinName } from '../latinNames.js';

const pad = (n) => String(n).padStart(2, '0');

/* A printed report carries a fixed stamp, not a sentence: 21-10-2025 12:13:23. */
const stamp = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} `
    + `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const yearsOld = (dob) => {
  if (!dob) return null;
  const born = new Date(dob);
  if (Number.isNaN(born.getTime())) return null;
  const now = new Date();
  let years = now.getFullYear() - born.getFullYear();
  const monthDiff = now.getMonth() - born.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < born.getDate())) years -= 1;
  return years;
};

const FLAG_WORD = { H: 'Above range', L: 'Below range', A: 'Abnormal' };

/* The lockup is drawn smaller on a phone, where the sheet is read at arm's length. */
const useNarrow = () => {
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width:760px)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width:760px)');
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
};

function Field({ label, children }) {
  return (
    <div className="labdoc-field">
      <span className="labdoc-key">{label}</span>
      <span className="labdoc-val">{children}</span>
    </div>
  );
}

export default function LabReport({ data, printedAt }) {
  if (!data) return null;
  const { order, items } = data;
  const narrow = useNarrow();
  const age = yearsOld(order.date_of_birth);
  const sex = order.gender ? order.gender.charAt(0).toUpperCase() + order.gender.slice(1).toLowerCase() : '';
  const ageSex = [age !== null ? `${age} Year` : null, sex].filter(Boolean).join(' / ');
  const abnormal = items.some((item) => item.results.some((r) => r.flag && r.flag !== 'N'));

  return (
    <article className="labdoc" dir="ltr" lang="en" data-no-i18n>
      <header className="labdoc-head">
        <Lockup size={narrow ? 42 : 50} tagline={false} />
        <div className="labdoc-lab">
          <strong>ERZA Clinical Laboratory</strong>
          <span>18 El Nasr Street, Nasr City, Cairo, Egypt</span>
          <span>Tel +20 2 2261 4400 · reports@erza-eg.com</span>
        </div>
      </header>

      <div className="labdoc-rule" />

      <div className="labdoc-title">
        <h1>Laboratory Result Report</h1>
      </div>

      <section className="labdoc-meta" aria-label="Visit details">
        <div className="labdoc-meta-col">
          <Field label="Visit Number">{order.order_no}</Field>
          <Field label="Patient Name">{latinName(order.patient_name)}</Field>
          <Field label="Age / Sex">{ageSex || '—'}</Field>
          <Field label="Referred By">{order.doctor_name ? latinName(order.doctor_name) : '—'}</Field>
          <Field label="Client Number">{order.mrn}</Field>
        </div>
        <div className="labdoc-meta-col">
          <Field label="Registered">{stamp(order.created_at)}</Field>
          <Field label="Collected">{stamp(order.collected_at)}</Field>
          <Field label="Authenticated">{stamp(order.verified_at)}</Field>
          <Field label="Printed">{stamp(printedAt || new Date())}</Field>
        </div>
      </section>

      <div className="labdoc-rule" />

      <table className="labdoc-table">
        <colgroup>
          <col className="labdoc-col-test" />
          <col className="labdoc-col-result" />
          <col className="labdoc-col-unit" />
          <col className="labdoc-col-range" />
        </colgroup>
        <thead>
          <tr>
            <th>Test Name</th>
            <th>Result</th>
            <th>Unit</th>
            <th>Reference Range</th>
          </tr>
        </thead>
        {items.map((item) => (
          <tbody key={item.id}>
            <tr className="labdoc-panel">
              <td colSpan={4}>
                <strong>{item.test_name}</strong>
                <span className="labdoc-panel-meta">
                  {[item.test_code, item.sample_type, item.accession_no && `Acc. ${item.accession_no}`]
                    .filter(Boolean).join(' · ')}
                </span>
              </td>
            </tr>
            {item.results.map((result, index) => {
              const off = result.flag && result.flag !== 'N';
              return (
                <tr key={`${item.id}-${index}`} className={off ? 'is-off' : ''}>
                  <td className="labdoc-test">{result.name}</td>
                  <td className="labdoc-result">
                    <strong>{result.value}</strong>
                    {off && <span className="labdoc-flag" title={FLAG_WORD[result.flag] || 'Outside range'}>{result.flag}</span>}
                  </td>
                  <td className="labdoc-unit">{result.unit || '—'}</td>
                  <td className="labdoc-range">{result.ref_range || '—'}</td>
                </tr>
              );
            })}
            {item.results.length === 0 && (
              <tr><td colSpan={4} className="labdoc-empty">No values recorded for this test.</td></tr>
            )}
          </tbody>
        ))}
      </table>

      {abnormal && (
        <p className="labdoc-legend">
          <span className="labdoc-flag">H</span> above the reference range
          <span className="labdoc-legend-gap" />
          <span className="labdoc-flag">L</span> below the reference range
        </p>
      )}

      <section className="labdoc-foot">
        <div className="labdoc-sign">
          <span className="labdoc-key">Reviewed and approved by</span>
          <strong>{order.verified_by ? latinName(order.verified_by) : 'Consultant pathologist'}</strong>
          <small>{stamp(order.verified_at)}</small>
        </div>
        <div className="labdoc-stamp-box">
          <span className="labdoc-key">Signature</span>
          <span className="labdoc-sign-line" />
        </div>
      </section>

      <footer className="labdoc-note">
        Results relate only to the sample received and tested. Reference ranges are those of this laboratory.
        Please discuss these results with your doctor.
      </footer>

    </article>
  );
}
