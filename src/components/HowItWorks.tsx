'use client';
import { useState } from 'react';
import type { Content } from '@/lib/content';
import { ICON_SETS } from '@/lib/icons';
import { cx } from '@/lib/cx';
import { Button, Ico, Rating } from './ui';
import s from './HowItWorks.module.scss';

/** Desktop: 3 cards. Mobile: one card at a time with arrows. */
export default function HowItWorks({ c }: { c: Content }) {
  const n = c.steps.length;
  const [a, setA] = useState(0);
  const go = (d: number) => setA((i) => (i + d + n) % n);
  return (
    <section className={s.section}>
      <div className={s.inner}>
        <h2 className={s.title}>{c.stepsTitle}</h2>
        <div className={s.row}>
          <button onClick={() => go(-1)} aria-label="Previous step" className={s.arrow}>‹</button>
          <ol className={s.list}>
            {c.steps.map((step, i) => (
              <li key={step.title} className={cx(s.card, i === 1 && s.cardMid, i !== a && s.cardHidden)}>
                <Ico name={ICON_SETS.steps[i] ?? 'truck'} w={32} className={s.ico} /><h3 className={s.cardTitle}>{step.title}</h3><p className={s.text}>{step.text}</p>
              </li>
            ))}
          </ol>
          <button onClick={() => go(1)} aria-label="Next step" className={s.arrow}>›</button>
        </div>
        <Button className={s.cta}>{c.cta}</Button><Rating label={c.ratingLabel} className={s.rating} />
      </div>
    </section>
  );
}
