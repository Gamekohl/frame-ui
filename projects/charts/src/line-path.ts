import { ChartPoint, FrChartCurve } from './chart.types';

/** Draws a line through the points and leaves a gap where a value is missing. */
export function linePath(
  points: readonly (ChartPoint | null)[],
  curve: FrChartCurve,
  width: number,
): string {
  return segments(points)
    .map((segment) => segmentPath(segment, curve, width))
    .join(' ');
}

/** The same line, closed along the baseline. */
export function areaPath(
  points: readonly (ChartPoint | null)[],
  curve: FrChartCurve,
  width: number,
  baseline: number,
): string {
  return segments(points)
    .map((segment) => {
      const last = segment[segment.length - 1];

      return `${segmentPath(segment, curve, width)} L ${round(last.x)} ${round(baseline)} L ${round(segment[0].x)} ${round(baseline)} Z`;
    })
    .join(' ');
}

function segments(points: readonly (ChartPoint | null)[]): readonly (readonly ChartPoint[])[] {
  const result: ChartPoint[][] = [];
  let open = false;

  for (const point of points) {
    if (point) {
      if (open) {
        result[result.length - 1].push(point);
      } else {
        result.push([point]);
      }
    }

    open = point !== null;
  }

  return result;
}

function segmentPath(points: readonly ChartPoint[], curve: FrChartCurve, width: number): string {
  const visible = thinOut(points, width);
  const start = `M ${round(visible[0].x)} ${round(visible[0].y)}`;

  if (visible.length === 1) {
    // The round line cap turns this into a dot.
    return `${start} h 0`;
  }

  return visible.slice(1).reduce((path, point, index) => {
    const x = round(point.x);
    const y = round(point.y);

    if (visible !== points || curve === 'linear' || curve === 'sharp') {
      return `${path} L ${x} ${y}`;
    }

    if (curve === 'step') {
      return `${path} H ${x} V ${y}`;
    }

    const previous = visible[index];
    const controlX = round((previous.x + point.x) / 2);

    return `${path} C ${controlX} ${round(previous.y)}, ${controlX} ${y}, ${x} ${y}`;
  }, start);
}

/**
 * Keeps the highest and lowest point per pixel column when there are more points than pixels.
 * The line looks the same, but the browser draws a few hundred points instead of all of them.
 */
export function thinOut(points: readonly ChartPoint[], width: number): readonly ChartPoint[] {
  const columns = Math.max(Math.ceil(width), 1);

  if (points.length <= columns * 2) {
    return points;
  }

  const size = points.length / columns;
  const result = [points[0]];

  for (let column = 0; column < columns; column++) {
    const end = Math.min(Math.floor((column + 1) * size), points.length);
    let low = Math.floor(column * size);
    let high = low;

    for (let index = low + 1; index < end; index++) {
      if (points[index].y < points[low].y) low = index;
      if (points[index].y > points[high].y) high = index;
    }

    result.push(points[Math.min(low, high)], points[Math.max(low, high)]);
  }

  result.push(points[points.length - 1]);

  return result;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
