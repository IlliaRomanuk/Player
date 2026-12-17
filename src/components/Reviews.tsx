"use client";
import { useState } from "react";
import type { Content } from "@/lib/content";
import { PHOTOS } from "@/lib/photos";
import { cx } from "@/lib/cx";
import { Button, Img, Rating } from "./ui";
import s from "./Reviews.module.scss";

// 11 columns x 2 rows on desktop = 22 cells. Replace with real UGC photos when they are exported.
const GRID_SOURCES = [
  PHOTOS.gridOne,
  PHOTOS.gridTwo,
  PHOTOS.gridTree,
  PHOTOS.gridFour,
  PHOTOS.gridFive,
  PHOTOS.gridSix,
  PHOTOS.gridSeven,
  PHOTOS.gridEight,
  PHOTOS.gridNine,
  PHOTOS.gridTen,
  PHOTOS.gridEleven,
  PHOTOS.gridTwelve,
  PHOTOS.gridThirteen,
  PHOTOS.gridFourteen,
  PHOTOS.gridFifteen,
  PHOTOS.gridSixteen,
  PHOTOS.gridSeventeen,
  PHOTOS.gridEighteen,
  PHOTOS.gridNineteen,
  PHOTOS.gridTwenty,
  PHOTOS.gridTwentyOne,
  PHOTOS.gridTwentyTwo,
];
const GRID = Array.from({ length: 22 }, (_, i) => ({
  id: `grid-${i + 1}`,
  src: GRID_SOURCES[i % GRID_SOURCES.length],
}));

export default function Reviews({ c }: { c: Content }) {
  const n = c.reviews.length;
  const [a, setA] = useState(0);
  const go = (d: number) => setA((i) => (i + d + n) % n);
  const slots = [-1, 0, 1];
  return (
    <section className={s.section} aria-labelledby="fans">
      <div className={s.head}>
        <h2 id="fans" className={s.title}>
          {c.fansTitle}
        </h2>
        <p className={s.text}>{c.fansText}</p>
      </div>
      <div className={s.grid} aria-hidden>
        {GRID.map((p, i) => (
          <Img
            key={p.id}
            src={p.src}
            alt=""
            sizes="(min-width:768px) 9vw, 25vw"
            className={cx(s.cell, i >= 8 && s.cellExtra)}
          />
        ))}
      </div>
      <div className={s.carousel}>
        <button
          onClick={() => go(-1)}
          aria-label="Previous review"
          className={s.arrow}
        >
          ‹
        </button>
        <ul className={s.track} aria-live="polite">
          {slots.map((o) => {
            const r = c.reviews[(a + o + n) % n];
            return (
              <li key={o} className={cx(s.card, o === 0 ? s.active : s.side)}>
                <p className={s.cardHead}>
                  <span className={s.avatar} />
                  {r.name}
                  <span className={s.stars}>★★★★★</span>
                </p>
                <p className={s.quote}>{r.text}</p>
              </li>
            );
          })}
        </ul>
        <button
          onClick={() => go(1)}
          aria-label="Next review"
          className={s.arrow}
        >
          ›
        </button>
      </div>
      <div className={s.dots}>
        {c.reviews.map((_, i) => (
          <button
            key={i}
            onClick={() => setA(i)}
            aria-label={`Review ${i + 1}`}
            aria-current={i === a}
            className={cx(s.dot, i === a && s.dotActive)}
          />
        ))}
      </div>
      <div className={s.ctaWrap}>
        <Button>{c.cta}</Button>
        <Rating label={c.ratingLabel} className={s.rating} />
      </div>
    </section>
  );
}
