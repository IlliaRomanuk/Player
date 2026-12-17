import type { Content } from '@/lib/content';
import { ICON_SETS } from '@/lib/icons';
import { Button, Ico, Rating } from './ui';
import Gallery from './Gallery';
import s from './Benefits.module.scss';

export default function Benefits({ c }: { c: Content }) {
  return (
    <section className={s.section}>
      <div className={s.inner}>
        <h2 className={s.title}>{c.benefitsTitle}</h2>
        <div className={s.gallery}><Gallery /></div>
        <ul className={s.list}>
          {c.benefits.map((b, i) => (
            <li key={b.title} className={s.item}>
              <Ico name={ICON_SETS.benefits[i] ?? 'leafCircle'} w={42} className={s.ico} />
              <div><h3 className={s.itemTitle}>{b.title}</h3><p className={s.text}>{b.text}</p></div>
            </li>
          ))}
        </ul>
        <div className={s.mobileCta}><Button>{c.cta}</Button><Rating label={c.ratingLabel} className={s.rating} /></div>
      </div>
    </section>
  );
}
