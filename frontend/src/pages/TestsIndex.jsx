import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PosterPage, { SectionTitle, PosterCard } from '../components/PosterShell.jsx';
import Icon from '../components/Icon.jsx';
import { TESTS, GROUPS } from './Landing.jsx';

/**
 * Test guide (/tests) - the full catalogue, filtered by group.
 * Same shell, cards and typography as the home page poster.
 */
export default function TestsIndex() {
  const [params] = useSearchParams();
  const [group, setGroup] = useState(params.get('group') || 'الكل');
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim();
    return TESTS.filter((t) => (group === 'الكل' || t.group === group)
      && (!q || t.name.includes(q) || t.code.toLowerCase().includes(q.toLowerCase())));
  }, [group, query]);

  return (
    <PosterPage
      title="دليل التحاليل والفحوصات"
      sub="كل تحليل باسمه العلمي، مع مدة النتيجة وطريقة التحضير"
      current="دليل التحاليل"
    >
      <div className="ps-wrap">
        <div className="ps-toolbar">
          <div className="ps-chips">
            {GROUPS.map((g) => (
              <button key={g} type="button" className={`ps-chip${group === g ? ' is-on' : ''}`} onClick={() => setGroup(g)}>
                {g}
              </button>
            ))}
          </div>
          <input
            className="ps-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم التحليل أو رمزه"
            aria-label="ابحث عن تحليل"
          />
        </div>

        <SectionTitle>{group === 'الكل' ? 'جميع التحاليل' : group}</SectionTitle>

        <ul className="ps-grid">
          {rows.map((t) => (
            <PosterCard
              key={t.code}
              to={`/tests/${t.code}`}
              icon={<Icon name="flask" size={38} />}
              title={t.name}
              text={`${t.code} · ${t.group}`}
              meta={`النتيجة خلال ${t.hours} ساعة`}
            />
          ))}
        </ul>

        {rows.length === 0 && (
          <p className="ps-empty">
            لا يوجد تحليل بهذا الاسم. جرّب كلمة أخرى أو <Link to="/book">احجز موعد</Link> واسأل الفريق.
          </p>
        )}
      </div>
    </PosterPage>
  );
}
