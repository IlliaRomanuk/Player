import type { Content } from '@/lib/content';
import { PHOTOS } from '@/lib/photos';
import { Button, Img } from './ui';
import s from './Founder.module.scss';

/* Mobile order: title, photos, text (no button). */
export default function Founder({ c }: { c: Content }) {
  return (
    <section className={s.section}>
      <div className={s.inner}>
        <h2 className={s.title}>{c.founderTitle}</h2>
        <div className={s.collage}>
          <Img src={PHOTOS.robe} alt="Founder in a white robe" sizes="(min-width:1280px) 380px, 60vw" className={s.photoMain} />
          <Img src={PHOTOS.graysetPicture} alt="" sizes="170px" className={s.photoTop} />
          <Img src={PHOTOS.window} alt="" sizes="130px" className={s.photoBottom} />
        </div>
        <div className={s.text}>{c.founderText.map((p, i) => <p key={i}>{p}</p>)}</div>
        <div className={s.cta}><Button arrow={false}>{c.cta}</Button></div>
      </div>
    </section>
  );
}
