import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PosterPage from '../components/PosterShell.jsx';
import { Icon } from '../components/Icons.jsx';

/**
 * About
 * -----
 * The page behind the promises on the home page. Each block has its own
 * anchor, its own icon and a large faint icon behind the text, so the links
 * from the trust strip, the navy band and the footer all land on a real
 * answer instead of a paragraph on the home page.
 */

const BLOCKS = [
  {
    id: 'about',
    icon: 'flask',
    title: 'عن المعمل',
    lead: 'معمل تحاليل طبية في مدينة نصر، القاهرة',
    body: 'إيـــــرزا لاب معمل تحاليل طبية في مدينة نصر، القاهرة. بيوصلك طلب الدكتور أو حجزك من الموقع، بنسحب العينة، والنتيجة بتطلع بعد مراجعة دكتور التحاليل وتوقيعه.',
    wide: true,
  },
  {
    id: 'privacy',
    icon: 'shieldCheck',
    title: 'الخصوصية',
    lead: 'بياناتك ونتايجك لك وحدك',
    body: 'بيانات المريض ونتايجه ما بتظهرش غير لصاحبه. كل حساب بيدخل برقمه السري، والنتيجة ما بتفتحش على البوابة غير بعد توقيع الدكتور، والملفات محفوظة على سيرفر المعمل وبيتعملها نسخة احتياطية يوميًا، وما بنشاركش أي بيانات مع أي طرف تالت.',
  },
  {
    id: 'quality',
    icon: 'shieldCross',
    title: 'الجودة والدقة',
    lead: 'كل نتيجة بتعدي على خطوتين',
    body: 'كل نتيجة بتعدي على خطوتين: الفني بيدخل القيمة، ودكتور التحاليل بيراجعها ويوقّعها قبل ما تطلع. القيم اللي بره المعدل بتتعلّم تلقائيًا، والأجهزة بتتعاير بشكل دوري، وأي تعديل بعد التوقيع بيتسجل في سجل التغييرات.',
  },
  {
    id: 'location',
    icon: 'pin',
    title: 'موقعنا والتواصل',
    lead: '18 شارع النصر، مدينة نصر، القاهرة',
    body: 'السبت للخميس من 07:30 الصبح لـ 22:00 بالليل. الحجز من الموقع أو بالتليفون، وسحب العينات من البيت بموعد مسبق.',
    phone: '+20 2 2261 4400',
    wide: true,
  },
];

const JUMPS = [
  { to: '/about#about', label: 'عن المعمل' },
  { to: '/about#privacy', label: 'الخصوصية' },
  { to: '/about#quality', label: 'الجودة' },
  { to: '/about#location', label: 'الموقع' },
];

export default function About() {
  const { hash } = useLocation();

  // Land on the right block when a link carries an anchor.
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    const target = document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  return (
    <PosterPage
      title="عن المعمل"
      sub="مين إحنا، وإزاي بنحفظ بياناتك، وإزاي بنضمن دقة النتيجة"
      current="عن المعمل"
      actions={
        <ul className="ab-jump">
          {JUMPS.map((j) => (
            <li key={j.to}>
              <Link to={j.to}>{j.label}</Link>
            </li>
          ))}
        </ul>
      }
    >
      <div className="ab-wrap">
        {BLOCKS.map((b) => (
          <article className={`ab-card${b.wide ? ' ab-card--wide' : ''}`} id={b.id} key={b.id}>
            <span className="ab-wm" aria-hidden="true">
              <Icon name={b.icon} size={230} stroke={1} />
            </span>
            <span className="ab-badge" aria-hidden="true">
              <Icon name={b.icon} size={26} stroke={1.8} />
            </span>
            <h2 className="ab-title">{b.title}</h2>
            <p className="ab-lead">{b.lead}</p>
            <p className="ab-body">{b.body}</p>
            {b.phone && (
              <p className="ab-meta" id="contact">
                <a href="tel:+20222614400" dir="ltr">{b.phone}</a>
                <Link to="/book">احجز موعد</Link>
              </p>
            )}
          </article>
        ))}
      </div>
    </PosterPage>
  );
}
