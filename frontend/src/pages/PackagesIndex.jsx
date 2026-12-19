import PosterPage, { SectionTitle, PosterCard } from '../components/PosterShell.jsx';
import Icon from '../components/Icon.jsx';
import { PACKAGES } from './Landing.jsx';

/**
 * Packages (/packages) - the check-up bundles, on the same poster shell.
 */
export default function PackagesIndex() {
  return (
    <PosterPage
      title="باقات الفحص"
      sub="مجموعة تحاليل تُطلب معاً في زيارة واحدة"
      current="باقات الفحص"
    >
      <div className="ps-wrap">
        <SectionTitle>الباقات المتاحة</SectionTitle>
        <ul className="ps-grid">
          {PACKAGES.map((p) => (
            <PosterCard
              key={p.slug}
              to={`/packages/${p.slug}`}
              icon={<Icon name={p.icon || 'clipboard'} size={38} />}
              title={p.title}
              text={p.text}
              meta={p.chip}
            />
          ))}
        </ul>
      </div>
    </PosterPage>
  );
}
