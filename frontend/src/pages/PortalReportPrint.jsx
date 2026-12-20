import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, clearToken } from '../api.js';
import { useI18n } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import LabReport from '../components/LabReport.jsx';
import Lockup from '../components/Lockup.jsx';

/* The same document, opened on its own so the browser's print dialogue turns
   it into the PDF the patient keeps. */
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
      const timer = window.setTimeout(() => window.print(), 700);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [data]);

  async function signOut() {
    await api('/portal/logout', { method: 'POST' }).catch(() => {});
    clearToken();
    // A full navigation, so the router cannot fall back to a page that expects a
    // signed-in patient: the public home page is always where signing out lands.
    window.location.replace('/');
  }

  return (
    <div className="portal-doc-page" dir={ar ? 'rtl' : 'ltr'} lang={ar ? 'ar' : 'en'}>
      <div className="portal-doc-bar no-print">
        <div className="portal-doc-bar-in">
          <Link className="pdb-brand" to="/" aria-label="إيـــــرزا لاب">
            <Lockup size={30} tagline={false} />
          </Link>
          <Link className="btn" to={`/portal/orders/${id}`}>
            <Icon name="arrowLeft" size={15} />{ar ? 'رجوع للنتيجة' : 'Back to the result'}
          </Link>
          <div className="pdb-actions">
            <button className="btn primary" type="button" onClick={() => window.print()}>
              <Icon name="print" size={15} />{ar ? 'طباعة أو حفظ PDF' : 'Print or save as PDF'}
            </button>
            <button className="btn" type="button" onClick={signOut}>
              <Icon name="logout" size={15} />{ar ? 'خروج' : 'Sign out'}
            </button>
          </div>
        </div>
      </div>

      <div className="labdoc-frame">
        {error && <div className="alert error labdoc-alert">{error}</div>}
        <LabReport data={data} />
      </div>
    </div>
  );
}
