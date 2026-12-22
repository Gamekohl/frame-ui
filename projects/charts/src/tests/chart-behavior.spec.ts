import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { FrChart, FrChartClickEvent, FrChartDataPoint, FrChartType } from '../chart';
import { buildChartScale } from '../chart-scale';
import { thinOut } from '../line-path';

@Component({
  imports: [FrChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <frame-chart
      [type]="type()"
      [data]="data()"
      [yKey]="yKey()"
      [max]="max()"
      (chartClick)="clicks.push($event)"
    />
  `,
})
class Host {
  readonly type = signal<FrChartType>('line');
  readonly data = signal<readonly FrChartDataPoint[]>([]);
  readonly yKey = signal<string | null>(null);
  readonly max = signal<number | null>(null);
  readonly clicks: FrChartClickEvent[] = [];
}

function render(type: FrChartType, data: readonly FrChartDataPoint[], set?: (host: Host) => void) {
  const fixture = TestBed.createComponent(Host);

  fixture.componentInstance.type.set(type);
  fixture.componentInstance.data.set(data);
  set?.(fixture.componentInstance);
  fixture.detectChanges();

  const svg = fixture.nativeElement.querySelector('.frame-chart__surface') as SVGSVGElement;

  svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 640, height: 320 }) as DOMRect;

  return { fixture, svg, chart: chartOf(fixture) };
}

function chartOf(fixture: ComponentFixture<Host>): FrChart {
  return fixture.debugElement.query(By.directive(FrChart)).componentInstance;
}

function press(svg: SVGSVGElement, key: string): void {
  svg.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}

describe('FrChart behavior', () => {
  it('leaves a gap for missing values instead of drawing them as zero', () => {
    const { fixture, chart } = render('line', [
      { name: 'a', value: 50 },
      { name: 'b', value: 60 },
      { name: 'c', value: null },
      { name: 'd', value: 55 },
      { name: 'e', value: 58 },
    ]);
    const path = fixture.nativeElement.querySelector('.frame-chart__line').getAttribute('d');

    expect(path.match(/M/g).length).toBe(2);

    chart.activeIndex.set(2);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.frame-chart__tooltip-row').length).toBe(0);
  });

  it('activates the bar under the pointer', () => {
    const { fixture, svg, chart } = render('bar', [
      { name: 'a', value: 1 },
      { name: 'b', value: 2 },
      { name: 'c', value: 3 },
      { name: 'd', value: 4 },
    ]);

    [...fixture.nativeElement.querySelectorAll('.frame-chart__bar')].forEach((bar, index) => {
      const x = Number(bar.getAttribute('x')) + Number(bar.getAttribute('width')) / 2;

      svg.dispatchEvent(new MouseEvent('pointermove', { clientX: x, clientY: 100 }));
      expect(chart.activeIndex()).toBe(index);
    });
  });

  it('reports the row behind a heatmap cell, also when the data is not sorted', () => {
    const { fixture, svg } = render(
      'heatmap',
      [
        { name: '09:00', day: 'Mon', value: 1 },
        { name: '12:00', day: 'Tue', value: 4 },
      ],
      (host) => host.yKey.set('day'),
    );
    const cell = fixture.nativeElement.querySelectorAll('.frame-chart__heatmap-cell')[3];
    const { clicks } = fixture.componentInstance;

    svg.dispatchEvent(
      new MouseEvent('click', {
        clientX: Number(cell.getAttribute('x')) + 5,
        clientY: Number(cell.getAttribute('y')) + 5,
      }),
    );

    expect(clicks[0].label).toBe('Tue / 12:00');
    expect(clicks[0].datum?.['value']).toBe(4);
  });

  it('can be read and clicked with the keyboard', () => {
    const { fixture, svg, chart } = render('line', [
      { name: 'a', value: 1 },
      { name: 'b', value: 2 },
      { name: 'c', value: 3 },
    ]);

    press(svg, 'ArrowRight');
    press(svg, 'ArrowRight');
    press(svg, 'Enter');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role=status]').textContent).toContain('b');
    expect(fixture.componentInstance.clicks[0].datum?.['name']).toBe('b');

    press(svg, 'End');
    press(svg, 'ArrowRight');
    expect(chart.activeIndex()).toBe(2);

    press(svg, 'Escape');
    expect(chart.activeIndex()).toBeNull();
  });

  it('draws very long series without overflowing the stack or the page', () => {
    const data = Array.from({ length: 200_000 }, (_, index) => ({ name: index, value: Math.sin(index) }));
    const { fixture } = render('line', data);
    const path = fixture.nativeElement.querySelector('.frame-chart__line').getAttribute('d');

    expect(path.length).toBeLessThan(40_000);
  });

  it('keeps the peaks when it thins out a line', () => {
    const points = Array.from({ length: 10_000 }, (_, x) => ({ x, y: x === 4321 ? 99 : 1 }));
    const result = thinOut(points, 100);

    expect(result.length).toBeLessThanOrEqual(202);
    expect(result.some((point) => point.y === 99)).toBe(true);
  });

  it('uses the given end of the axis', () => {
    const { fixture } = render('bar', [{ name: 'a', value: 50 }], (host) => host.max.set(100));
    const bar = fixture.nativeElement.querySelector('.frame-chart__bar');
    const grid = [...fixture.nativeElement.querySelectorAll('.frame-chart__grid line')].map((line) =>
      Number(line.getAttribute('y1')),
    );

    expect(Number(bar.getAttribute('height'))).toBeCloseTo(
      (Math.max(...grid) - Math.min(...grid)) / 2,
    );
  });
});

describe('buildChartScale', () => {
  it('picks round steps', () => {
    expect(buildChartScale(0, 314, { intervals: 5 })).toEqual({
      min: 0,
      max: 400,
      ticks: [0, 100, 200, 300, 400],
    });
    expect(buildChartScale(99.9, 99.98, { intervals: 5 }).ticks).toEqual([
      99.9, 99.92, 99.94, 99.96, 99.98,
    ]);
    expect(buildChartScale(0, 0.04, { intervals: 4 }).ticks).toEqual([0, 0.01, 0.02, 0.03, 0.04]);
  });

  it('survives flat, empty and reversed ranges', () => {
    expect(buildChartScale(0, 0, { intervals: 5 })).toMatchObject({ min: 0, max: 1 });

    for (const scale of [
      buildChartScale(5, 5, { intervals: 5 }),
      buildChartScale(-5, -5, { intervals: 5 }),
      buildChartScale(0, 10, { intervals: 5, min: 20, max: 10 }),
    ]) {
      expect(scale.max).toBeGreaterThan(scale.min);
      expect(scale.ticks.length).toBeGreaterThan(1);
    }
  });
});
