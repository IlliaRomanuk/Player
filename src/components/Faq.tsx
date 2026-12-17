'use client';
import { useState } from 'react';
import type { Content } from '@/lib/content';
import { PHOTOS } from '@/lib/photos';
import { cx } from '@/lib/cx';
import { Button, Img, Rating, Rect } from './ui';
import s from './Faq.module.scss';

export default function Faq({ c }: { c: Content }) {
  const [open, setOpen] = useState(0);
  return (
    <section className={s.section}>
      <div className={s.inner}>
        <div>
          <h2 className={s.title}>{c.faqTitle}</h2>
          <dl>
            {c.faq.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={i} className={s.item}>
                  <dt><button aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? -1 : i)} className={s.q}>
                    {f.q}<span aria-hidden className={s.sign}>{isOpen ? '−' : '+'}</span></button></dt>
                  <dd id={`faq-${i}`} aria-hidden={!isOpen} className={cx(s.answer, isOpen && s.open)}><p>{f.a}</p></dd>
                </div>
              );
            })}
          </dl>
          <div className={s.mobileCta}><Button>{c.cta}</Button><Rating label={c.ratingLabel} className={s.rating} /></div>
        </div>
        <div className={s.collage} aria-hidden>
          <Rect className={s.rect1} />
          <Rect className={s.rect2} />
          <Img src={PHOTOS.green} alt="" sizes="170px" className={s.photoTop} />
          <Img src={PHOTOS.readingFAQ} alt="" sizes="220px" className={s.photoBottom} />
          <Img src={PHOTOS.grayset} alt="" sizes="230px" className={s.photoMid} />
        </div>
      </div>
    </section>
  );
}
