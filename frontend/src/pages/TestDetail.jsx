import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import Icon from '../components/Icon.jsx';
import BrandMark from '../components/BrandMark.jsx';
import { TEST_INFO, TEST_INFO_EN, arabicAnalyte, arabicCategory } from '../testInfo.js';
import { LanguageToggle, useI18n } from '../i18n.jsx';

/* One test, as the public website shows it: what it measures, the sample, how
   long the result takes, what to do before the visit, and the values it reports
   with their reference ranges. The catalogue comes from the server, so the
   ranges on this page are the same ones the laboratory reports against. */
export default function TestDetail() {
  const { code } = useParams();
  const { lang } = useI18n();
  const english = lang === 'en';
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    setError('');
    api(`/public/tests/${code}`)
      .then(setData)
      .catch((err) => setError(err.status === 404 ? 'not-found' : err.message));
  }, [code]);

  const key = String(code || '').toUpperCase();
  const info = (english ? TEST_INFO_EN : TEST_INFO)[key] || {};
  const test = data && data.test;

  return (
    <div className="site" dir="rtl" lang="ar">
      <header className="site-nav">
        <div className="site-wrap site-nav-inner">
          <Link to="/" className="site-brand">
            <span className="site-brand-mark"><BrandMark size={22} /></span>
            <span className="site-brand-text">
              <strong>إيـــــرزا لاب</strong>
              <small>Erza Lab</small>
            </span>
          </Link>
          <nav className="site-links">
            <a href="/#tests">التحاليل</a>
            <a href="/#packages">الباقات</a>
            <a href="/#how">كيف نعمل</a>
            <a href="/about#contact">تواصل معنا</a>
          </nav>
          <div className="site-actions">
            <LanguageToggle />
            <Link className="btn site-outline" to="/">الرئيسية</Link>
            <Link className="btn primary" to="/portal/login">دخول المرضى</Link>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="site-wrap test-detail">
          {error === 'not-found' && (
            <>
              <h1>التحليل غير موجود</h1>
              <p className="owner-lead">يمكنك الرجوع إلى دليل التحاليل واختيار تحليل آخر.</p>
              <Link className="btn primary" to="/#tests">دليل التحاليل</Link>
            </>
          )}
          {error && error !== 'not-found' && <div className="alert error">{error}</div>}
          {!data && !error && <p className="owner-lead">جاري التحميل…</p>}

          {test && (
            <>
              <span className="section-eyebrow">دليل التحاليل</span>
              <h1 className="test-detail-title">{english ? (info.nameEn || test.name) : (info.name || test.name)}</h1>
              <p className="test-detail-sub" dir="ltr">{test.name} · {test.code}</p>

              <div className="test-facts">
                <div className="test-fact">
                  <span className="test-fact-icon"><Icon name="clock" size={18} /></span>
                  <strong>مدة النتيجة</strong>
                  <small>{test.turnaround_hours} ساعة</small>
                </div>
                <div className="test-fact">
                  <span className="test-fact-icon"><Icon name="activity" size={18} /></span>
                  <strong>نوع العينة</strong>
                  <small>{sampleLabel(test.sample_type)}</small>
                </div>
                <div className="test-fact">
                  <span className="test-fact-icon"><Icon name="clipboard" size={18} /></span>
                  <strong>القسم</strong>
                  <small>{english ? test.category : arabicCategory(test.category)}</small>
                </div>
              </div>

              <div className="test-block">
                <h2>التحليل بيقيس إيه؟</h2>
                <p>{english ? (test.description || 'A laboratory test; your physician explains what the result means.') : (info.what || test.description)}</p>
              </div>

              <div className="test-block">
                <h2>التحضير قبل السحب</h2>
                <p>{english ? (test.preparation || info.prepEn || 'No special preparation, unless your physician says otherwise.') : (test.preparation || info.prep)}</p>
              </div>

              <div className="test-block">
                <h2>القيم الطبيعية</h2>
                <p className="test-block-note">القيم المرجعية التي يقاس عليها التحليل في معملنا. قد تختلف قليلًا حسب العمر والحالة الصحية، والطبيب هو من يفسر النتيجة.</p>
                <div className="owner-table-wrap">
                  <table className="table compact">
                    <thead>
                      <tr>
                        <th>الفحص</th>
                        <th>الوحدة</th>
                        <th>المعدل الطبيعي</th>
                      </tr>
                    </thead>
                    <tbody>
                      {test.analytes.map((analyte) => (
                        <tr key={analyte.name}>
                          <td>{english ? analyte.name : arabicAnalyte(analyte.name)}</td>
                          <td dir="ltr">{analyte.unit || '-'}</td>
                          <td dir="ltr">{analyte.ref_range || '-'}</td>
                        </tr>
                      ))}
                      {test.analytes.length === 0 && (
                        <tr><td colSpan={3}>لا توجد قيم مسجلة لهذا التحليل.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="test-cta">
                <div>
                  <strong>تحب تحجز {info.name || test.name}؟</strong>
                  <p>سجّل من الموقع وهنكلمك لتأكيد الميعاد، أو اطلب سحب العينة من البيت.</p>
                </div>
                <Link className="btn primary" to="/#register">احجز موعد</Link>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function sampleLabel(type) {
  const map = { 'Whole Blood': 'دم كامل', Serum: 'سيرم', Urine: 'بول', Stool: 'براز', Plasma: 'بلازما' };
  return map[type] || type;
}
