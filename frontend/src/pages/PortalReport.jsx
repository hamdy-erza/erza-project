import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, dateTime } from '../api.js';
import { TEST_INFO, arabicAnalyte, flagLabel, flagTone } from '../testInfo.js';
import { LanguageToggle, useI18n } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';

/* One released report, for the patient it belongs to. */
export default function PortalReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const { lang } = useI18n();

  useEffect(() => {
    api(`/portal/orders/${id}`)
      .then(setData)
      .catch((err) => {
        if (err.status === 401) navigate('/portal/login', { replace: true });
        else setError(err.message);
      });
  }, [id, navigate]);

  return (
    <div className="owner-shell owner-wide" dir="rtl" lang="ar">
      <header className="owner-head">
        <div>
          <span className="owner-eyebrow"><Icon name="flask" size={16} />نتيجة تحليل</span>
          <h1>{data ? data.order.order_no : '…'}</h1>
          <p className="owner-lead">
            {data ? `${data.order.patient_name} · $<span className="date">{dateTime(data.order.created_at)}</span> · راجعها ${data.order.verified_by || 'الطبيب المختص'}` : ''}
          </p>
        </div>
        <div className="owner-head-actions">
          <LanguageToggle />
          <Link className="btn" to="/portal">رجوع</Link>
          {data && (
            <Link className="btn primary" to={`/portal/orders/${id}/print`}>تحميل النتيجة PDF</Link>
          )}
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      {data && data.items.map((item) => (
        <div key={item.id} className="owner-table-wrap" style={{ marginBottom: 18 }}>
          <table className="table compact">
            <thead>
              <tr>
                <th colSpan={4}>{TEST_INFO[item.test_code] ? TEST_INFO[item.test_code].name : item.test_name} <span dir="ltr">({item.test_code})</span></th>
              </tr>
              <tr>
                <th>الفحص</th>
                <th>النتيجة</th>
                <th>الوحدة</th>
                <th>المعدل الطبيعي</th>
              </tr>
            </thead>
            <tbody>
              {item.results.map((result, index) => (
                <tr key={index}>
                  <td>{arabicAnalyte(result.name)}</td>
                  <td dir="ltr">
                    {result.value}
                    <span className={`pill ${flagTone(result.flag) === 'ok' ? 'ok' : 'warn'}`} style={{ marginInlineStart: 8 }}>{flagLabel(result.flag, lang)}</span>
                  </td>
                  <td dir="ltr">{result.unit || '-'}</td>
                  <td dir="ltr">{result.ref_range || '-'}</td>
                </tr>
              ))}
              {item.results.length === 0 && (
                <tr><td colSpan={4}>لا توجد قيم مسجلة.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
