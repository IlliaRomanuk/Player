import Drawer from './Drawer';

class SoundDriver {
  private file: Blob;
  private context: AudioContext;
  private gainNode: GainNode; // регулятор гучності
  private audioBuffer?: AudioBuffer; // декодований звук
  private source?: AudioBufferSourceNode; // одноразове «джерело» — після stop() його не можна запустити знову
  private drawer?: Drawer;
  private startedAt = 0; // час context, коли трек «почався б» з 0 секунди
  private offset = 0; // позиція (сек), з якої продовжимо після паузи
  private running = false;

  public onEnded?: () => void; // трек доіграв до кінця
  public onTime?: (time: number, duration: number) => void; // для підпису часу

  constructor(file: Blob) {
    this.file = file;
    this.context = new AudioContext();
    this.gainNode = this.context.createGain();
    this.gainNode.connect(this.context.destination); // з'єднуємо один раз: source -> gain -> колонки
  }

  public async init(parent: HTMLElement): Promise<void> {
    const arrayBuffer = await this.file.arrayBuffer();
    this.audioBuffer = await this.context.decodeAudioData(arrayBuffer);
    this.drawer = new Drawer(this.audioBuffer, parent, t => this.seek(t));
    this.drawer.init();
    this.tick();
  }

  get duration(): number {
    return this.audioBuffer?.duration ?? 0;
  }

  private startSource(): void {
    if (!this.audioBuffer) return;
    const source = this.context.createBufferSource();
    source.buffer = this.audioBuffer;
    source.connect(this.gainNode);
    source.onended = () => {
      // onended спрацьовує і на stop(); тому в stopSource() ми його скидаємо.
      // Сюди потрапляємо лише коли трек доіграв сам.
      this.running = false;
      this.offset = 0;
      this.source = undefined;
      this.tick();
      this.onEnded?.();
    };
    source.start(0, this.offset); // 2-й аргумент — з якої секунди почати
    this.startedAt = this.context.currentTime - this.offset;
    this.source = source;
  }

  private stopSource(): void {
    if (!this.source) return;
    this.source.onended = null;
    this.source.stop();
    this.source.disconnect();
    this.source = undefined;
  }

  public getCurrentTime(): number {
    if (!this.running) return this.offset;
    return Math.min(this.context.currentTime - this.startedAt, this.duration);
  }

  public async play(): Promise<void> {
    if (!this.audioBuffer || this.running) return;
    this.running = true;
    await this.context.resume();
    this.startSource();
  }

  public pause(): void {
    if (!this.running) return;
    this.offset = this.getCurrentTime(); // запам'ятовуємо, де зупинились
    this.stopSource();
    this.running = false;
  }

  // Stop: зупинка + курсор на початок
  public stop(): void {
    this.stopSource();
    this.running = false;
    this.offset = 0;
    this.tick();
  }

  // Перемотка (її викликає drag курсору)
  public seek(time: number): void {
    this.offset = Math.max(0, Math.min(this.duration, time));
    if (this.running) {
      this.stopSource();
      this.startSource(); // перезапускаємо джерело з нової позиції
    }
    this.tick();
  }

  public changeVolume(volume: number): void {
    this.gainNode.gain.value = volume; // 0..1
  }

  // Оновлює курсор та підпис часу
  public tick(): void {
    const t = this.getCurrentTime();
    this.drawer?.setTime(t);
    this.onTime?.(t, this.duration);
  }

  public resize(): void {
    this.drawer?.redraw();
    this.tick();
  }

  public destroy(): void {
    this.stopSource();
    this.running = false;
    this.drawer?.destroy();
    void this.context.close();
  }
}

export default SoundDriver;
