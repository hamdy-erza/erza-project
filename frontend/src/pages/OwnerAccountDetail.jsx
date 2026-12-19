import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, dateTime } from '../api.js';
import { LanguageToggle } from '../i18n.jsx';

/* One account, opened from the owner list. */
export default function OwnerAccountDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/owner/accounts/${id}`)
      .then(setData)
      .catch((err) => {
        if (err.status === 401) navigate('/owner', { replace: true });
        else setError(err.message);
      });
  }, [id, navigate]);

  const account = data && data.account;
  const rows = account ? [
    ['الاسم', account.name],
    ['النوع', account.kind === 'staff' ? 'عامل بالمعمل' : 'مريض'],
    ['التصنيف', account.label || '-'],
    ['رقم الموبايل', account.phone || '-'],
    ['البريد الإلكتروني', account.email || '-'],
    ['تاريخ التسجيل', dateTime(account.created_at)],
    ['رقم الملف', account.mrn || '-'],
    ['النوع الاجتماعي', account.gender || '-'],
    ['تاريخ الميلاد', account.date_of_birth || '-'],
    ['فصيلة الدم', account.blood_type || '-'],
    ['العنوان', account.address || '-'],
    ['التحليل المطلوب', account.requested_test || '-'],
    ['ملاحظات', account.note || '-'],
    ['اسم المستخدم', account.username || '-']
  ] : [];

  return (
    <div className="owner-shell owner-wide" dir="rtl" lang="ar">
      <header className="owner-head">
        <div>
          <span className="owner-eyebrow">حساب</span>
          <h1>{account ? account.name : '…'}</h1>
          <p className="owner-lead">{account ? `اتعمل في $<span className="date">{dateTime(account.created_at)}</span>` : ''}</p>
        </div>
        <div className="owner-head-actions">
          <LanguageToggle />
          <Link className="btn" to="/owner/accounts">رجوع للقائمة</Link>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      {account && (
        <div className="owner-table-wrap">
          <table className="table compact">
            <tbody>
              {rows.map(([label, value]) => (
                <tr key={label}>
                  <th style={{ width: 200 }}>{label}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
