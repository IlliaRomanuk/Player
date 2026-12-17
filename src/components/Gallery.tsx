'use client';
import { useState } from 'react';
import { PHOTOS } from '@/lib/photos';
import { cx } from '@/lib/cx';
import { Img } from './ui';
import s from './Gallery.module.scss';

// slide 2 uses the large robe photo, every other slide uses the gray-set photo
const SLIDES = ['White Robe', 'Robe Detail', 'Cotton Tee', 'Night Set', 'Shorts', 'Cardigan', 'Sleep Shirt', 'Robe Set'].map((label, i) => ({ label, src: i === 1 ? PHOTOS.robeLarge : PHOTOS.grayset }));

export default function Gallery() {
  const [i, setI] = useState(0);
  const go = (d: number) => setI((n) => (n + d + SLIDES.length) % SLIDES.length);
  return (
    <div className={s.gallery}>
      <button onClick={() => go(-1)} aria-label="Previous image" className={cx(s.arrow, s.prev)}>‹</button>
      <div className={s.stage}>
        <Img src={SLIDES[i].src} alt={SLIDES[i].label} priority={i === 0} sizes="(min-width:768px) 30vw, 80vw" className={s.photo} />
        <ul className={s.thumbs} aria-label="Thumbnails">
          {SLIDES.map((slide, n) => (
            <li key={slide.label}><button onClick={() => setI(n)} aria-label={slide.label} aria-current={n === i} className={cx(s.thumb, n === i && s.thumbActive)}><Img src={slide.src} alt="" sizes="24px" className={s.thumbImg} /></button></li>
          ))}
        </ul>
      </div>
      <button onClick={() => go(1)} aria-label="Next image" className={cx(s.arrow, s.next)}>›</button>
      <p className={s.caption}>{SLIDES[i].label}</p>
    </div>
  );
}
