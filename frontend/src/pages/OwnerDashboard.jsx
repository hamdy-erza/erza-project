import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, clearToken, dateOnly, dateTime, money } from '../api.js';
import Icon from '../components/Icon.jsx';
import { LanguageToggle } from '../i18n.jsx';

/* Owner dashboard.
   -----------------
   One screen for the whole laboratory: the queue of today's visits with the
   number each patient holds, a running feed of everything that happens, the
   money taken, what each member of staff did, and the catalogue the lab
   offers. Everything on the page is read from the live tables and refreshed
   on its own, so the owner can leave it open on a screen. */

const pad = (n) => String(n).padStart(2, '0');

const clock = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const fullStamp = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const STATUS = {
  requested: { label: 'في انتظار السحب', tone: 'wait' },
  collected: { label: 'تم سحب العينة', tone: 'work' },
  in_process: { label: 'في المعمل', tone: 'work' },
  resulted: { label: 'النتائج مسجلة', tone: 'work' },
  verified: { label: 'التقرير صدر', tone: 'done' }
};

const EVENT = {
  registered: { icon: 'user', label: 'تسجيل' },
  booked: { icon: 'calendar', label: 'حجز' },
  collected: { icon: 'drop', label: 'عينة' },
  resulted: { icon: 'clipboard', label: 'نتائج' },
  released: { icon: 'file', label: 'تقرير' },
  paid: { icon: 'wallet', label: 'دفعة' }
};

const ROLE = { reception: 'استقبال', lab: 'فني معمل', doctor: 'طبيب / مسؤول' };

/* The day the queue belongs to, written the way the site writes dates. */
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const shortDay = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export default function OwnerDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState(null);
  const timer = useRef(null);

  const load = useCallback(async (quiet) => {
    try {
      const next = await api('/owner/dashboard');
      setData(next);
      setUpdated(new Date());
      setError('');
    } catch (err) {
      if (err.status === 401) {
        navigate('/owner', { replace: true });
        return;
      }
      if (!quiet) setError(err.message);
    }
  }, [navigate]);

  useEffect(() => {
    load(false);
    timer.current = window.setInterval(() => load(true), 20000);
    return () => window.clearInterval(timer.current);
  }, [load]);

  async function signOut() {
    await api('/owner/logout', { method: 'POST' }).catch(() => {});
    clearToken();
    navigate('/owner', { replace: true });
  }

  const queue = data ? data.queue : null;
  const serving = queue && queue.serving;
  const dayName = queue ? shortDay(queue.day) : '';
  const queueTitle = queue && queue.isToday ? 'دور النهاردة' : 'آخر يوم عمل';

  return (
    <div className="owner-shell owner-wide" dir="rtl" lang="ar">
      <header className="owner-head">
        <div>
          <span className="owner-eyebrow"><Icon name="chart" size={16} />لوحة صاحب المعمل</span>
          <h1>المعمل الآن</h1>
          <p className="owner-lead">
            الدور والحركة والفلوس والشغل، كله من نفس الشاشة وبيتحدث لوحده.
            {updated && <span className="own-updated"> آخر تحديث {fullStamp(updated)}</span>}
          </p>
        </div>
        <div className="owner-head-actions">
          <span className="own-tag">المالك</span>
          <LanguageToggle />
          <Link className="btn small" to="/"><Icon name="globe" size={16} />الموقع</Link>
          <button className="btn small" type="button" onClick={signOut}>خروج</button>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}
      {!data && !error && <p className="owner-lead">جاري التحميل…</p>}

      {data && (
        <>
          <div className="own-kpis">
            <div className="own-kpi own-kpi-lead">
              <span className="own-kpi-label">بيتم خدمة رقم</span>
              <strong className="own-kpi-big">{serving ? serving.number : '—'}</strong>
              <span className="own-kpi-sub">
                {serving ? serving.patient_name : 'مفيش حد على الكرسي دلوقتي'}
              </span>
            </div>
            <div className="own-kpi">
              <span className="own-kpi-label">{queue.isToday ? 'حجوزات النهاردة' : 'حجوزات آخر يوم عمل'}</span>
              <strong>{queue.visits.length}</strong>
              <span className="own-kpi-sub">زيارة محجوزة</span>
            </div>
            <div className="own-kpi">
              <span className="own-kpi-label">مستنيين السحب</span>
              <strong>{queue.waiting}</strong>
              <span className="own-kpi-sub">في الاستقبال</span>
            </div>
            <div className="own-kpi">
              <span className="own-kpi-label">شغالين في المعمل</span>
              <strong>{queue.onBench}</strong>
              <span className="own-kpi-sub">عينات تحت التحليل</span>
            </div>
            <div className="own-kpi">
              <span className="own-kpi-label">تقارير خلصت</span>
              <strong>{queue.done}</strong>
              <span className="own-kpi-sub">النهاردة</span>
            </div>
            <div className="own-kpi">
              <span className="own-kpi-label">تحصيل النهاردة</span>
              <strong dir="ltr">{money(data.revenue.today)}</strong>
              <span className="own-kpi-sub">جنيه · {data.revenue.paymentsToday} دفعة</span>
            </div>
          </div>

          <div className="own-split">
            <section className="own-card">
              <div className="own-card-head">
                <h2><Icon name="users" size={20} />{queueTitle}</h2>
                <span className="own-card-note">{queue.isToday ? dayName : `${dayName} · ${queue.visits.length} زيارة`}</span>
              </div>

              {queue.visits.length === 0 && (
                <p className="own-empty">مفيش حجوزات النهاردة لسه.</p>
              )}

              <ol className="own-queue">
                {queue.visits.map((visit) => {
                  const state = STATUS[visit.status] || { label: visit.status, tone: 'wait' };
                  const isServing = serving && serving.number === visit.number;
                  return (
                    <li key={visit.id} className={`own-queue-row${isServing ? ' is-now' : ''}`}>
                      <span className="own-q-num">{visit.number}</span>
                      <span className="own-q-main">
                        <strong>{visit.patient_name}</strong>
                        <small>{visit.tests || 'بدون تحاليل'}</small>
                      </span>
                      <span className="own-q-meta">
                        <span className="own-q-time">{clock(visit.time)}</span>
                        <span className={`own-pill ${state.tone}`}>{state.label}</span>
                      </span>
                      <span className="own-q-ahead">
                        {visit.ahead > 0
                          ? <>قبله <strong>{visit.ahead}</strong></>
                          : <>أول الدور</>}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="own-card">
              <div className="own-card-head">
                <h2><Icon name="activity" size={20} />سجل الحركة</h2>
                <span className="own-card-note">الأحدث الأول</span>
              </div>

              {data.activity.length === 0 && <p className="own-empty">مفيش حركة مسجلة لسه.</p>}

              <ul className="own-feed">
                {data.activity.map((event, index) => {
                  const meta = EVENT[event.kind] || { icon: 'info', label: '' };
                  return (
                    <li key={`${event.kind}-${event.at}-${index}`} className="own-event">
                      <span className={`own-ev-ic ${event.kind}`}><Icon name={meta.icon} size={16} /></span>
                      <span className="own-ev-body">
                        <strong>{event.title}</strong>
                        <small>{event.detail}</small>
                        {event.by && <small className="own-ev-by">بواسطة {event.by}</small>}
                      </span>
                      <span className="own-ev-time">
                        <strong>{clock(event.at)}</strong>
                        <small>{dateOnly(event.at)}</small>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <section className="own-card own-money">
            <div className="own-card-head">
              <h2><Icon name="wallet" size={20} />الإيرادات</h2>
              <span className="own-card-note">من المدفوعات المسجلة</span>
            </div>
            <div className="own-money-grid">
              <div><span>النهاردة</span><strong dir="ltr">{money(data.revenue.today)}</strong></div>
              <div><span>آخر 7 أيام</span><strong dir="ltr">{money(data.revenue.week)}</strong></div>
              <div><span>آخر 30 يوم</span><strong dir="ltr">{money(data.revenue.month)}</strong></div>
              <div><span>فواتير النهاردة</span><strong dir="ltr">{money(data.revenue.invoicedToday)}</strong></div>
              <div><span>مستحق على المرضى</span><strong dir="ltr">{money(data.revenue.outstanding)}</strong></div>
            </div>
          </section>

          <section className="own-card own-team">
            <div className="own-card-head">
              <h2><Icon name="team" size={20} />شغل الفريق</h2>
              <span className="own-card-note">النهاردة / الإجمالي</span>
            </div>
            <div className="own-table-wrap">
              <table className="table compact own-staff">
                <thead>
                  <tr>
                    <th>الاسم</th>
                    <th>الدور</th>
                    <th>طلبات</th>
                    <th>عينات</th>
                    <th>نتائج</th>
                    <th>تقارير</th>
                    <th>مدفوعات</th>
                    <th>آخر شغل</th>
                  </tr>
                </thead>
                <tbody>
                  {data.staff.map((member) => (
                    <tr key={member.name}>
                      <td><strong>{member.name}</strong></td>
                      <td>{ROLE[member.role] || member.job_title}</td>
                      <td className="own-pair" dir="ltr">{member.today.orders} / {member.total.orders}</td>
                      <td className="own-pair" dir="ltr">{member.today.samples} / {member.total.samples}</td>
                      <td className="own-pair" dir="ltr">{member.today.results} / {member.total.results}</td>
                      <td className="own-pair" dir="ltr">{member.today.reports} / {member.total.reports}</td>
                      <td className="own-pair" dir="ltr">{member.today.payments} / {member.total.payments}</td>
                      <td><span className="date">{member.last_at ? dateTime(member.last_at) : '—'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="own-card own-cat-card">
            <div className="own-card-head">
              <h2><Icon name="tests" size={20} />دليل التحاليل</h2>
              <span className="own-card-note">
                {data.catalogue.tests} تحليل · {data.catalogue.analytes} قيمة
              </span>
            </div>
            <ul className="own-cat-grid">
              {data.catalogue.categories.map((row) => (
                <li key={row.category}>
                  <strong>{row.category}</strong>
                  <span>{row.tests} تحليل · {row.analytes} قيمة</span>
                </li>
              ))}
            </ul>
          </section>

          <p className="own-foot">
            <Link to="/owner/accounts">حسابات الموقع</Link> — كل مريض سجل وكل حساب عامل.
          </p>
        </>
      )}
    </div>
  );
}
