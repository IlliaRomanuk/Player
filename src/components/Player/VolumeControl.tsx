import { useRef } from 'react';

interface Props {
  value: number; // 0..1
  onChange: (value: number) => void;
}

// Сучасний контрол гучності: кнопка mute + слайдер із заливкою
export default function VolumeControl({ value, onChange }: Props) {
  const last = useRef(1); // гучність до mute

  const toggleMute = () => {
    if (value > 0) {
      last.current = value;
      onChange(0);
    } else {
      onChange(last.current || 1);
    }
  };

  return (
    <div className="volume">
      <button type="button" className="icon-btn" onClick={toggleMute} title="Mute">
        <svg viewBox="0 0 24 24">
          <path d="M3 9v6h4l5 4V5L7 9z" />
          {value > 0 && <path d="M16 8a5 5 0 010 8l-1-1.5a3 3 0 000-5z" />}
          {value > 0.5 && <path d="M18.5 5.5a9 9 0 010 13l-1-1.5a7 7 0 000-10z" />}
          {value === 0 && (
            <path d="M16 9l5 6m0-6l-5 6" stroke="currentColor" strokeWidth="2" fill="none" />
          )}
        </svg>
      </button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ ['--v' as string]: `${value * 100}%` }}
      />
    </div>
  );
}
