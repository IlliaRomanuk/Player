import type { Content } from '@/lib/content';
import { ICON_SETS } from '@/lib/icons';
import { cx } from '@/lib/cx';
import { Ico } from './ui';
import s from './Impact.module.scss';

export default function Impact({ c }: { c: Content }) {
  return (
    <section className={s.section}>
      <div className={s.inner}>
        <h2 className={s.title}>{c.impactTitle}</h2>
        <ul className={s.list}>
          {c.stats.map((stat, i) => (
            <li key={stat.label} className={cx(s.item, i === 1 && s.second, i > 1 && s.third)}>
              <Ico name={ICON_SETS.impact[i] ?? 'co2'} w={40} className={s.ico} />
              <p className={s.value}>{stat.value}</p>
              <p className={s.label}>{stat.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
