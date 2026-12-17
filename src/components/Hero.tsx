import Image from 'next/image';
import type { Content } from '@/lib/content';
import { ICONS, ICON_SETS } from '@/lib/icons';
import { PHOTOS } from '@/lib/photos';
import { cx } from '@/lib/cx';
import { Button, Ico, Img, Rect } from './ui';
import PressLogos from './PressLogos';
import s from './Hero.module.scss';

export default function Hero({ c }: { c: Content }) {
  return (
    <header className={s.hero}>
      <p className={s.announcement}>{c.announcement}</p>
      <div className={s.inner}>
        <Image src={ICONS.logo.src} width={ICONS.logo.w} height={ICONS.logo.h} alt="Byteex" priority className={s.logo} />
        <div className={s.grid}>
          <div className={s.left}>
            <h1 className={s.title}>{c.heroTitle}</h1>
            <ul className={s.bullets}>
              {c.heroBullets.map((b, i) => (<li key={b} className={s.bullet}><Ico name={ICON_SETS.hero[i] ?? 'leafCircle'} w={32} />{b}</li>))}
            </ul>
            <Button arrow="low" className={s.cta}>{c.cta}</Button>
            <figure className={s.card}>
              <figcaption className={s.cardHead}>
                <Image src={ICONS.avatar.src} width={ICONS.avatar.w} height={ICONS.avatar.h} alt="" className={s.avatar} />
                <span className={s.name}>{c.review.name}</span><span className={s.stars}>★★★★★</span><span className={s.badge}>{c.review.badge}</span>
              </figcaption>
              <blockquote className={s.quote}>{c.review.text}</blockquote>
            </figure>
          </div>
          <div className={s.right}>
            <p className={s.mobileTitle}>{c.heroTitle}</p>
            <div className={s.trio}>
              <Rect className={cx(s.rect, s.rectLeft)} />
              <Rect className={cx(s.rect, s.rectRight)} />
              <div className={s.photos}>
                <Img src={PHOTOS.grayset} alt="Model in gray lounge set" priority sizes="(min-width:768px) 15vw, 30vw" className={s.photoSide} />
                <Img src={PHOTOS.robe} alt="Model in white robe" priority sizes="(min-width:768px) 20vw, 40vw" className={s.photoMid} />
                <Img src={PHOTOS.reading} alt="Model reading a book" priority sizes="(min-width:768px) 15vw, 30vw" className={s.photoSide} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={s.asSeen}>
        <p className={s.asSeenLabel}>as seen in</p>
        <PressLogos items={c.press} />
      </div>
    </header>
  );
}
