import * as d3 from 'd3';

// Відступи графіку. Зверху лишаємо місце під трикутник курсора, знизу — під вісь часу.
const MARGIN = { top: 30, right: 16, bottom: 30, left: 16 };
const BARS = 320; // скільки стовпчиків малюємо (а не sampleRate, як у статті)

type SvgSel = d3.Selection<SVGSVGElement, unknown, null, undefined>;
type GSel = d3.Selection<SVGGElement, unknown, null, undefined>;
type RectSel = d3.Selection<SVGRectElement, unknown, null, undefined>;

export function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default class Drawer {
  private buffer: AudioBuffer;
  private parent: HTMLElement;
  private onSeek: (time: number) => void; // викликаємо, коли користувач тягне курсор / клікає
  private peaks: number[] = [];
  private time = 0;
  private x = d3.scaleLinear(); // секунди -> пікселі (x.invert: пікселі -> секунди)
  private svg?: SvgSel;
  private cursor?: GSel;
  private clipRect?: RectSel;

  constructor(
    buffer: AudioBuffer,
    parent: HTMLElement,
    onSeek: (time: number) => void
  ) {
    this.buffer = buffer;
    this.parent = parent;
    this.onSeek = onSeek;
  }

  // Ділимо канал на BARS блоків і беремо середню амплітуду кожного блоку
  private getPeaks(): number[] {
    const raw = this.buffer.getChannelData(0); // достатньо одного каналу
    const block = Math.floor(raw.length / BARS);
    const peaks: number[] = [];
    for (let i = 0; i < BARS; i += 1) {
      let sum = 0;
      for (let j = 0; j < block; j += 1) sum += Math.abs(raw[i * block + j]);
      peaks.push(sum / block);
    }
    const max = d3.max(peaks) || 1;
    return peaks.map(p => p / max); // нормалізуємо до 0..1
  }

  public init(): void {
    this.peaks = this.getPeaks(); // рахуємо один раз
    this.draw();
  }

  public redraw(): void {
    this.svg?.remove();
    this.draw();
  }

  public destroy(): void {
    this.svg?.remove();
    this.svg = undefined;
  }

  private clamp(t: number): number {
    return Math.max(0, Math.min(this.buffer.duration, t));
  }

  private draw(): void {
    const { clientWidth: width, clientHeight: height } = this.parent;
    const { left, right, top, bottom } = MARGIN;
    this.x.domain([0, this.buffer.duration]).range([left, width - right]);

    const svg = d3
      .select(this.parent)
      .append<SVGSVGElement>('svg')
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`);
    this.svg = svg;

    // ---- defs: градієнт для програного фрагмента + clipPath, що обрізає його по курсору ----
    const defs = svg.append('defs');
    const grad = defs
      .append('linearGradient')
      .attr('id', 'wave-grad')
      .attr('gradientUnits', 'userSpaceOnUse')
      .attr('x1', left)
      .attr('x2', width - right);
    grad.append('stop').attr('offset', '0%').attr('stop-color', '#6c5ce7');
    grad.append('stop').attr('offset', '100%').attr('stop-color', '#00b8d9');
    this.clipRect = defs
      .append('clipPath')
      .attr('id', 'played-clip')
      .append<SVGRectElement>('rect')
      .attr('x', 0)
      .attr('y', 0)
      .attr('height', height);

    // ---- сітка + вісь часу ----
    const ticks = this.x.ticks(Math.max(2, Math.min(12, Math.floor(width / 90))));
    svg
      .append('g')
      .selectAll('line')
      .data(ticks)
      .join('line')
      .attr('x1', d => this.x(d))
      .attr('x2', d => this.x(d))
      .attr('y1', top)
      .attr('y2', height - bottom)
      .style('stroke', 'var(--grid)');

    svg
      .append('g')
      .attr('transform', `translate(0, ${height - bottom + 4})`)
      .style('color', 'var(--muted)')
      .style('font-size', '11px')
      .call(
        d3
          .axisBottom(this.x)
          .tickValues(ticks)
          .tickFormat(d => formatTime(Number(d)))
          .tickSize(0)
      )
      .call(g => g.select('.domain').remove());

    // ---- хвиля: стовпчики малюємо двічі (сірі та кольорові), кольорові обрізає clipPath ----
    const mid = (top + height - bottom) / 2;
    const amp = (height - top - bottom) / 2;
    const band = (width - left - right) / this.peaks.length;
    const barW = Math.max(1, band * 0.6);

    const drawBars = (g: GSel, fill: string) =>
      g
        .selectAll<SVGRectElement, number>('rect')
        .data(this.peaks)
        .join('rect')
        .attr('x', (_, i) => left + i * band)
        .attr('width', barW)
        .attr('y', d => mid - Math.max(2, d * amp))
        .attr('height', d => Math.max(2, d * amp) * 2)
        .attr('rx', barW / 2)
        .style('fill', fill);

    drawBars(svg.append('g'), 'var(--wave)');
    drawBars(svg.append('g').attr('clip-path', 'url(#played-clip)'), 'url(#wave-grad)');

    // ---- курсор: прозора зона захоплення + вертикальна смужка + трикутник зверху ----
    const cursor = svg.append('g').style('cursor', 'ew-resize');
    cursor
      .append('rect')
      .attr('x', -10)
      .attr('y', 0)
      .attr('width', 20)
      .attr('height', height - bottom)
      .style('fill', 'transparent');
    cursor
      .append('line')
      .attr('y1', 18)
      .attr('y2', height - bottom)
      .attr('stroke-width', 2)
      .style('stroke', 'var(--accent)');
    cursor.append('path').attr('d', 'M-8,4 L8,4 L0,18 Z').style('fill', 'var(--accent)');
    this.cursor = cursor;

    // Перетягування курсору (d3-drag). container(svg) => event.x в координатах графіку.
    cursor.call(
      d3
        .drag<SVGGElement, unknown>()
        .container(svg.node() as SVGSVGElement)
        .on('start drag', (event: d3.D3DragEvent<SVGGElement, unknown, unknown>) =>
          this.onSeek(this.clamp(this.x.invert(event.x)))
        )
    );

    // Клік по графіку теж перемотує
    svg.on('click', (event: MouseEvent) =>
      this.onSeek(this.clamp(this.x.invert(d3.pointer(event, svg.node())[0])))
    );

    this.setTime(this.time);
  }

  // Викликається кожен кадр: рухає курсор і розширює «програну» область
  public setTime(t: number): void {
    this.time = t;
    const cx = this.x(t);
    this.cursor?.attr('transform', `translate(${cx}, 0)`);
    this.clipRect?.attr('width', cx);
  }
}
