import Image from 'next/image';
import { ICONS, type IconName } from '@/lib/icons';
import { cx } from '@/lib/cx';
import s from './ui.module.scss';

export function Button({ children, className, arrow = true }: { children: React.ReactNode; className?: string; arrow?: boolean | 'low' }) {
  return (
    <a href="#" className={cx(s.button, className)}>
      {children}
      {arrow && <svg className={arrow === 'low' ? s.arrowLow : undefined} width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden><path d="M0 5h14M10 1l4 4-4 4" stroke="currentColor" strokeWidth="1.4" /></svg>}
    </a>
  );
}

export function Rating({ label, className }: { label: string; className?: string }) {
  return (<p className={cx(s.rating, className)}><span className={s.stars} aria-label="5 stars">★★★★★</span>{label}</p>);
}

/** Image slot: next/image when `src` exists, otherwise a tinted placeholder. The parent class must set position and size. */
export function Img({ src, alt, className, tone = 'warm', priority = false, sizes = '(min-width:768px) 40vw, 100vw' }: { src?: string; alt: string; className?: string; tone?: 'warm' | 'grey'; priority?: boolean; sizes?: string }) {
  return (
    <div className={cx(s.img, className)}>
      {src ? <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={s.cover} /> : <div role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} className={cx(s.placeholder, s[tone])} />}
    </div>
  );
}

/** Icon image. `w` sets an exact width in px; height follows the aspect ratio (never stretched). */
export function Ico({ name, w, className }: { name: IconName; w?: number; className?: string }) {
  const i = ICONS[name];
  return <Image src={i.src} width={i.w} height={i.h} alt="" aria-hidden className={cx(s.ico, className)} style={w ? { width: w, height: 'auto' } : undefined} />;
}

/** Decorative cream gradient rectangle from the design. */
export function Rect({ className }: { className?: string }) {
  return <span aria-hidden className={cx(s.rect, className)} />;
}
