import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import SoundDriver from './SoundDriver';
import VolumeControl from './VolumeControl';
import { formatTime } from './Drawer';
import './Player.css';

type Status = 'idle' | 'loading' | 'ready' | 'playing' | 'paused';

export default function Player() {
  const driverRef = useRef<SoundDriver | null>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);

  const [status, setStatus] = useState<Status>('idle');
  const [fileName, setFileName] = useState('Файл не вибрано');
  const [dragOver, setDragOver] = useState(false);
  const [volume, setVolume] = useState(1);
  const [error, setError] = useState('');

  const loadFile = async (file?: File | null) => {
    if (!file || !waveRef.current) return;
    if (!file.type.includes('audio')) {
      setError('Потрібен аудіофайл');
      return;
    }
    setError('');
    setStatus('loading');
    driverRef.current?.destroy();
    driverRef.current = null;

    const driver = new SoundDriver(file);
    driver.onEnded = () => setStatus('paused');
    driver.onTime = (t, d) => {
      if (timeRef.current) timeRef.current.textContent = `${formatTime(t)} / ${formatTime(d)}`;
    };
    try {
      await driver.init(waveRef.current);
      driver.changeVolume(volume);
      driverRef.current = driver;
      setFileName(file.name);
      setStatus('ready');
    } catch (err) {
      console.error(err);
      driver.destroy();
      setError('Не вдалося прочитати файл');
      setStatus('idle');
    }
  };

  // Анімація курсора: поки грає — щокадру просимо драйвер оновити курсор
  useEffect(() => {
    if (status !== 'playing') return undefined;
    let id = 0;
    const frame = () => {
      driverRef.current?.tick();
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [status]);

  // Перемальовуємо графік при зміні розміру вікна; прибираємо AudioContext при виході
  useEffect(() => {
    const onResize = () => driverRef.current?.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      driverRef.current?.destroy();
    };
  }, []);

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    void loadFile(e.dataTransfer.files[0]);
  };

  const onPlayPause = useCallback(async () => {
    const driver = driverRef.current;
    if (!driver) return;
    if (status === 'playing') {
      driver.pause();
      setStatus('paused');
    } else {
      await driver.play();
      setStatus('playing');
    }
  }, [status]);

  const onStop = () => {
    driverRef.current?.stop(); // курсор -> на початок
    setStatus('ready');
  };

  const onVolume = (v: number) => {
    setVolume(v);
    driverRef.current?.changeVolume(v);
  };

  const disabled = status === 'idle' || status === 'loading';
  const hasFile = !disabled;

  return (
    <div className="player">
      <h1>D3 Audio Player</h1>
      <div className="title">{fileName}</div>

      <div
        className={`dropzone${dragOver ? ' over' : ''}${hasFile ? ' loaded' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => status === 'idle' && inputRef.current?.click()}
      >
        <div className="wave" ref={waveRef} />
        {status === 'idle' && <div className="hint">Перетягніть аудіофайл сюди<br />або клацніть, щоб обрати</div>}
        {status === 'loading' && <div className="hint">Завантаження...</div>}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        hidden
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          void loadFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {error && <div className="error">{error}</div>}

      <div className="toolbar">
        <button type="button" className="round main" disabled={disabled} onClick={onPlayPause} title="Play / Pause">
          <svg viewBox="0 0 24 24">
            {status === 'playing' ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}
          </svg>
        </button>
        <button type="button" className="round" disabled={disabled} onClick={onStop} title="Stop">
          <svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
        </button>
        <span className="time" ref={timeRef}>0:00 / 0:00</span>
        <button type="button" className="link" onClick={() => inputRef.current?.click()}>Змінити файл</button>
        <VolumeControl value={volume} onChange={onVolume} />
      </div>
    </div>
  );
}
