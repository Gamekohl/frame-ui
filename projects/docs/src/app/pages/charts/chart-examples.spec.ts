import { chartExamples } from './chart-examples.data';

describe('chart examples', () => {
  it.each(chartExamples)('$id defines everything its template binds', ({ code }) => {
    const text = code.map((block) => block.code).join('\n');
    const bound = [...text.matchAll(/\]="(\w+)"/g)].map((match) => match[1]);

    expect(bound.filter((name) => !new RegExp(`^${name}\\b.* = `, 'm').test(text))).toEqual([]);
  });
});
