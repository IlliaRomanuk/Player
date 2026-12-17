import Image from 'next/image';
import type { Content } from '@/lib/content';
import { ICONS, ICON_SETS } from '@/lib/icons';
import { PHOTOS } from '@/lib/photos';
import { cx } from '@/lib/cx';
import { Button, Img, Ico, Rating, Rect } from './ui';
import s from './FinalCta.module.scss';

export default function FinalCta({ c }: { c: Content }) {
  return (
    <section className={s.section}>
      <div className={s.inner}>
        <h2 className={s.title}>{c.finalTitle}</h2>
        <p className={s.text}>{c.finalText}</p>
        <div className={s.group}>
          <Rect className={cx(s.rect, s.rectLeft)} />
          <Rect className={cx(s.rect, s.rectRight)} />
          <div className={s.photos}>
            <Img src={PHOTOS.green} alt="Model in green pajamas" sizes="200px" className={s.side} />
            <Img src={PHOTOS.yellow} alt="Model in yellow pajamas" sizes="240px" className={s.mid} />
            <Img src={PHOTOS.grayset} alt="Model in gray lounge set" sizes="200px" className={s.side} />
          </div>
        </div>
        <Button className={s.cta}>{c.cta}</Button>
        <div className={s.ships}>
          <span className={s.shipsText}><Ico name="check" w={14} />Ships in 1-2 Days</span>
          <span aria-hidden className={s.divider} />
          <Image src={ICONS.payments.src} width={ICONS.payments.w} height={ICONS.payments.h} alt="Accepted payment methods: Amex, Apple Pay, Diners, Discover, Google Pay, Mastercard, PayPal, Shop Pay, Visa" className={s.payments} />
        </div>
        <Rating label={c.ratingLabel} className={s.rating} />
        <ul className={s.perks}>{c.perks.map((p, i) => <li key={p} className={s.perk}><Ico name={ICON_SETS.perks[i] ?? 'shieldGray'} w={36} />{p}</li>)}</ul>
      </div>
    </section>
  );
}
