import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, clearToken } from '../api.js';
import { useI18n } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import LabReport from '../components/LabReport.jsx';

/* One released report, for the patient it belongs to. The result itself is the
   printed document; the bar above it carries the way back, the download and
   the way out. */
export default function PortalReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const { lang } = useI18n();
  const ar = lang === 'ar';

  useEffect(() => {
    api(`/portal/orders/${id}`)
      .then(setData)
      .catch((err) => {
        if (err.status === 401) navigate('/portal/login', { replace: true });
        else setError(err.message);
      });
  }, [id, navigate]);

  /* Signing out clears the session and lands on the public site, never on a
     page that expects a signed-in patient. */
  async function signOut() {
    await api('/portal/logout', { method: 'POST' }).catch(() => {});
    clearToken();
    // A full navigation, so the router cannot fall back to a page that expects a
    // signed-in patient: the public home page is always where signing out lands.
    window.location.replace('/');
  }

  return (
    <div className="portal-doc-page" dir={ar ? 'rtl' : 'ltr'} lang={ar ? 'ar' : 'en'}>
      <header className="portal-doc-bar no-print">
        <div className="portal-doc-bar-in">
          <Link className="pdb-brand" to="/" aria-label="ERZA">
            <span className="pdb-mark" aria-hidden="true"><Icon name="flask" size={20} /></span>
            <span className="pdb-name">{ar ? 'إيـــــرزا لاب' : 'Erza Lab'}</span>
          </Link>
          <div className="pdb-actions">
            <Link className="btn" to="/portal">
              <Icon name="arrowLeft" size={15} />{ar ? 'رجوع لصفحتي' : 'Back to my page'}
            </Link>
            {data && (
              <Link className="btn primary" to={`/portal/orders/${id}/print`}>
                <Icon name="file" size={15} />{ar ? 'تحميل PDF' : 'Download PDF'}
              </Link>
            )}
            <button className="btn" type="button" onClick={signOut}>
              <Icon name="logout" size={15} />{ar ? 'خروج' : 'Sign out'}
            </button>
          </div>
        </div>
      </header>

      <div className="labdoc-frame">
        {error && <div className="alert error labdoc-alert">{error}</div>}
        {!data && !error && <p className="labdoc-loading">{ar ? 'جاري تحميل النتيجة…' : 'Loading the report…'}</p>}
        <LabReport data={data} />
      </div>
    </div>
  );
}
