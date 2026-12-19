import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, dateTime } from '../api.js';
import { TEST_INFO, arabicAnalyte, flagLabel, flagTone } from '../testInfo.js';
import { useI18n } from '../i18n.jsx';
import BrandMark from '../components/BrandMark.jsx';

/* The patient's copy of a released report: a plain sheet laid out for paper,
   with the laboratory header, the patient, the values against their ranges,
   the approving doctor and the date. The browser's print dialogue turns it
   into a PDF, in whichever language the site is set to. */
export default function PortalReportPrint() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang } = useI18n();
  const ar = lang === 'ar';
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/portal/orders/${id}`)
      .then(setData)
      .catch((err) => {
        if (err.status === 401) navigate('/portal/login', { replace: true });
        else setError(err.message);
      });
  }, [id, navigate]);

  // The sheet is the whole page, so printing can start as soon as the data lands.
  useEffect(() => {
    if (data) {
      const timer = window.setTimeout(() => window.print(), 600);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [data]);

  const order = data ? data.order : null;
  const items = data ? data.items : [];

  return (
    <div className="print-page" dir={ar ? 'rtl' : 'ltr'} lang={ar ? 'ar' : 'en'}>
      <div className="print-bar no-print">
        <Link className="btn" to={`/portal/orders/${id}`}>{ar ? 'رجوع للنتيجة' : 'Back to the result'}</Link>
        <button className="btn primary" type="button" onClick={() => window.print()}>
          {ar ? 'طباعة أو حفظ PDF' : 'Print or save as PDF'}
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}

      {order && (
        <article className="sheet">
          <header className="sheet-head">
            <div className="sheet-brand">
              <span className="site-brand-mark"><BrandMark size={26} /></span>
              <div>
                <strong>{ar ? 'إيرزا' : 'ERZA'}</strong>
                <small>{ar ? 'معمل تحاليل طبية' : 'ERZA LABORATORY'}</small>
              </div>
            </div>
            <div className="sheet-lab">
              <span>18 {ar ? 'شارع النصر، مدينة نصر، القاهرة' : 'El Nasr Street, Nasr City, Cairo'}</span>
              <span dir="ltr">+20 2 2261 4400 · reports@erza-lab.com</span>
            </div>
          </header>

          <h1 className="sheet-title">{ar ? 'تقرير نتيجة تحليل' : 'Laboratory Result Report'}</h1>

          <section className="sheet-patient">
            <div><span>{ar ? 'اسم المريض' : 'Patient'}</span><strong>{order.patient_name}</strong></div>
            <div><span>{ar ? 'رقم الملف' : 'File number'}</span><strong dir="ltr">{order.mrn}</strong></div>
            <div><span>{ar ? 'رقم الطلب' : 'Order number'}</span><strong dir="ltr">{order.order_no}</strong></div>
            <div><span>{ar ? 'تاريخ الطلب' : 'Order date'}</span><strong dir="ltr"><span className="date">{dateTime(order.created_at)}</span></strong></div>
            {order.doctor_name && (
              <div><span>{ar ? 'الطبيب المحول' : 'Referring doctor'}</span><strong>{order.doctor_name}</strong></div>
            )}
          </section>

          {items.map((item) => (
            <section className="sheet-test" key={item.id}>
              <h2>
                {TEST_INFO[item.test_code] && ar ? TEST_INFO[item.test_code].name : item.test_name}
                <span className="sheet-code" dir="ltr">{item.test_code}</span>
              </h2>
              <table className="sheet-table">
                <thead>
                  <tr>
                    <th>{ar ? 'الفحص' : 'Test'}</th>
                    <th>{ar ? 'النتيجة' : 'Result'}</th>
                    <th>{ar ? 'الوحدة' : 'Unit'}</th>
                    <th>{ar ? 'المعدل الطبيعي' : 'Reference range'}</th>
                    <th>{ar ? 'الملاحظة' : 'Flag'}</th>
                  </tr>
                </thead>
                <tbody>
                  {item.results.map((result, index) => (
                    <tr key={index}>
                      <td>{ar ? arabicAnalyte(result.name) : result.name}</td>
                      <td dir="ltr"><strong>{result.value}</strong></td>
                      <td dir="ltr">{result.unit || '-'}</td>
                      <td dir="ltr">{result.ref_range || '-'}</td>
                      <td>
                        <span className={`sheet-flag ${flagTone(result.flag)}`}>{flagLabel(result.flag, lang)}</span>
                      </td>
                    </tr>
                  ))}
                  {item.results.length === 0 && (
                    <tr><td colSpan={5}>{ar ? 'لا توجد قيم مسجلة لهذا التحليل.' : 'No values recorded for this test.'}</td></tr>
                  )}
                </tbody>
              </table>
            </section>
          ))}

          <section className="sheet-foot">
            <div>
              <span>{ar ? 'راجعها واعتمدها' : 'Reviewed and approved by'}</span>
              <strong>{order.verified_by_name || (ar ? 'الطبيب المختص' : 'Specialist doctor')}</strong>
              <small>{order.verified_at ? dateTime(order.verified_at) : dateTime(order.created_at)}</small>
            </div>
            <div className="sheet-sign">
              <span>{ar ? 'التوقيع' : 'Signature'}</span>
              <span className="sheet-sign-line" />
            </div>
          </section>

          <footer className="sheet-note">
            {ar
              ? 'النتائج تخص العينة المفحوصة فقط. راجع طبيبك لتفسير النتيجة.'
              : 'Results relate only to the sample tested. Discuss them with your doctor.'}
          </footer>
        </article>
      )}
    </div>
  );
}
