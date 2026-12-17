'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import type { Press } from '@/lib/content';
import { cx } from '@/lib/cx';
import s from './PressLogos.module.scss';
/** Desktop: centered wrapping row. Mobile: 3 logos visible, horizontal scroll with dots. */
export default function PressLogos({ items }: { items: Press[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const positions = Math.max(items.length - 2, 1);
  const step = () => (ref.current ? ref.current.scrollWidth / items.length : 0);
  const onScroll = () => setActive(Math.min(positions - 1, Math.round((ref.current?.scrollLeft ?? 0) / (step() || 1))));
  const goTo = (n: number) => ref.current?.scrollTo({ left: n * step(), behavior: 'smooth' });
  return (
    <>
      <ul ref={ref} onScroll={onScroll} className={s.list}>
        {items.map((p) => (
          <li key={p.name} className={s.item}>
            {p.src ? (
              <Image src={p.src} alt={p.name} width={p.w} height={p.h} className={s.logo} style={{ width: `clamp(${Math.round(p.width * 0.45)}px, ${((p.width / 1464) * 100).toFixed(1)}vw, ${p.width}px)`, height: 'auto' }} />
            ) : (
              <span className={s.text}>{p.name}</span>
            )}
          </li>
        ))}
      </ul>
      <div className={s.dots}>
        {Array.from({ length: positions }, (_, n) => (
          <button key={n} onClick={() => goTo(n)} aria-label={`Show logos ${n + 1}`} aria-current={n === active} className={cx(s.dot, n === active && s.dotActive)} />
        ))}
      </div>
    </>
  );
}
