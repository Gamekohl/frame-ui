import { transpile } from 'typescript';

import { chartExamples } from './chart-examples.data';

describe('chart examples', () => {
  it.each(chartExamples)('$id defines everything its template binds', ({ code }) => {
    const text = code.map((block) => block.code).join('\n');
    const bound = [...text.matchAll(/\]="(\w+)"/g)].map((match) => match[1]);

    expect(bound.filter((name) => !new RegExp(`^${name}\\b.* = `, 'm').test(text))).toEqual([]);
  });

  it.each(chartExamples)('$id runs as class members', ({ code }) => {
    const members = code
      .filter((block) => block.language === 'ts')
      .map((block) => block.code.replace(/^import .*$/gm, ''))
      .join('\n');

    expect(() => new Function(transpile(`new (class {${members}})()`))()).not.toThrow();
  });
});
