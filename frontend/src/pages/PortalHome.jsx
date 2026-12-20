import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, clearToken, dateTime } from '../api.js';
import Icon from '../components/Icon.jsx';
import { TEST_INFO } from '../testInfo.js';
import { LanguageToggle } from '../i18n.jsx';

/* The patient's own page: the visits they booked and the reports released to
   them. Nothing from anyone else's file is loaded here. */
const arabicTests = (order) => {
  const codes = order.test_codes || [];
  const names = codes.map((code) => (TEST_INFO[code] ? TEST_INFO[code].name : null)).filter(Boolean);
  return names.length ? names.join('، ') : (order.tests || '-');
};

export default function PortalHome() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/portal/me')
      .then(setData)
      .catch((err) => {
        if (err.status === 401) navigate('/portal/login', { replace: true });
        else setError(err.message);
      });
  }, [navigate]);

  /* Signing out clears the session and returns to the public site, not to a
     page that expects a signed-in patient. */
  async function signOut() {
    await api('/portal/logout', { method: 'POST' }).catch(() => {});
    clearToken();
    // A full navigation, so the router cannot fall back to a page that expects a
    // signed-in patient: the public home page is always where signing out lands.
    window.location.replace('/');
  }

  return (
    <div className="owner-shell owner-wide" dir="rtl" lang="ar">
      <header className="owner-head">
        <div className="owner-brand" style={{ marginBottom: 18 }}>
          <span className="portal-lockup-mark" aria-hidden="true">
            <svg viewBox="0 0 32 34" width="26" height="28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3.5h8M13.6 3.5v7.2l-5.1 12.1A2.4 2.4 0 0010.7 26h10.6a2.4 2.4 0 002.2-3.2L18.4 10.7V3.5" />
              <path d="M10.2 17.4h11.6" />
              <path d="M26.6 6.6c0 0 2.1 2.4 2.1 3.7a2.1 2.1 0 11-4.2 0c0-1.3 2.1-3.7 2.1-3.7z" />
            </svg>
          </span>
          <div>
            <strong>إيـــــرزا لاب</strong>
            <small>Erza Lab</small>
          </div>
        </div>
        <div>
          <span className="owner-eyebrow"><Icon name="user" size={16} />صفحتك</span>
          <h1><span lang="ar" dir="rtl">{data ? data.patient.name : '…'}</span></h1>
          <p className="owner-lead">
            {data ? `رقم الملف ${data.patient.mrn} · ${data.patient.phone || ''}` : ''}
          </p>
        </div>
        <div className="owner-head-actions">
          <LanguageToggle />
          <button className="btn" type="button" onClick={signOut}>خروج</button>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      {data && data.orders.length === 0 && data.bookings.length === 0 && (
        <div className="owner-table-wrap portal-empty">
          <span className="portal-empty-icon"><Icon name="file" size={24} /></span>
          <strong>لسه مفيش حجوزات أو نتايج على حسابك</strong>
          <p className="owner-lead">
            أول ما تحجز موعد من الموقع، هتلاقي حجزك هنا. ولما التحليل يتنفذ ويتراجع من الطبيب،
            النتيجة هتظهر في نفس الصفحة.
          </p>
          <a className="btn primary" href="/#register">احجز موعد من الموقع</a>
        </div>
      )}

      {data && !(data.orders.length === 0 && data.bookings.length === 0) && (
        <>
          <h2 className="section-title"><Icon name="file" size={16} />نتايجك</h2>
          {data.orders.length === 0 && (
            <p className="owner-lead">مفيش نتايج لسه. أول ما التحليل يتنفذ ويتراجع، هتلاقيه هنا.</p>
          )}
          {data.orders.length > 0 && (
            <div className="owner-table-wrap">
              <table className="table compact">
                <thead>
                  <tr>
                    <th>رقم الطلب</th>
                    <th>التحاليل</th>
                    <th>التاريخ</th>
                    <th>الحالة</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.orders.map((order) => (
                    <tr key={order.id}>
                      <td dir="ltr">{order.order_no}</td>
                      <td>{arabicTests(order)}</td>
                      <td><span className="date">{dateTime(order.created_at)}</span></td>
                      <td>
                        {order.released
                          ? <span className="pill ok">جاهزة</span>
                          : <span className="pill">{order.status === 'pending' ? 'قيد التنفيذ' : 'تحت المراجعة'}</span>}
                      </td>
                      <td>
                        {order.released
                          ? <Link className="btn" to={`/portal/orders/${order.id}`}>اعرض النتيجة</Link>
                          : <span className="owner-lead">-</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h2 className="section-title"><Icon name="clock" size={16} />مواعيدك</h2>
          {data.bookings.length === 0 && <p className="owner-lead">مفيش مواعيد مسجلة.</p>}
          {data.bookings.length > 0 && (
            <div className="owner-table-wrap">
              <table className="table compact">
                <thead>
                  <tr>
                    <th>رقم الحجز</th>
                    <th>المطلوب</th>
                    <th>ملاحظات</th>
                    <th>تاريخ التسجيل</th>
                  </tr>
                </thead>
                <tbody>
                  {data.bookings.map((booking) => (
                    <tr key={booking.reference}>
                      <td dir="ltr">{booking.reference}</td>
                      <td>{booking.requested_test || 'استشارة'}</td>
                      <td>{booking.note || '-'}</td>
                      <td><span className="date">{dateTime(booking.created_at)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
