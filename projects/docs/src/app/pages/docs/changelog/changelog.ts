import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FrBadge, FrBadgeVariant } from '@frame-ui-ng/components';

import { DocsCodeBlockComponent } from '../shared/components/docs-code-block/docs-code-block';
import { DocsCodeLanguage } from '../shared/components/docs-code-block/docs-code-block.types';
import changelog010 from './entries/0.1.0-beta.0.json';
import changelog020 from './entries/0.2.0-beta.0.json';
import changelog030 from './entries/0.3.0-beta.0.json';
import changelog040 from './entries/0.4.0-beta.0.json';
import changelog041 from './entries/0.4.1-beta.0.json';
import changelog042 from './entries/0.4.2-beta.0.json';
import changelog050 from './entries/0.5.0-beta.0.json';
import changelog060 from './entries/0.6.0-beta.0.json';
import changelog100 from './entries/1.0.0.json';
import changelog101 from './entries/1.0.1.json';
import changelog110 from './entries/1.1.0.json';
import changelog200 from './entries/2.0.0.json';
import changelog201 from './entries/2.0.1.json';

type ChangelogSection = {
  readonly title: string;
  readonly items: readonly string[];
};

type ChangelogChangeKind = 'Added' | 'Changed' | 'Breaking' | 'Fixed';

type ChangelogCodeExample = {
  readonly title: string;
  readonly language: DocsCodeLanguage;
  readonly code: string;
};

type ChangelogComparison = {
  readonly title?: string;
  readonly beforeTitle: string;
  readonly afterTitle: string;
  readonly before: ChangelogCodeExample;
  readonly after: ChangelogCodeExample;
};

type ChangelogHighlight = {
  readonly title: string;
  readonly kind?: ChangelogChangeKind;
  readonly description: string;
  readonly items?: readonly string[];
  readonly code?: readonly ChangelogCodeExample[];
  readonly comparison?: ChangelogComparison;
};

type ChangelogEntry = {
  readonly version: string;
  readonly label: string;
  readonly highlights?: readonly ChangelogHighlight[];
  readonly sections: readonly ChangelogSection[];
};

@Component({
  selector: 'app-changelog',
  imports: [DocsCodeBlockComponent, FrBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './changelog.html',
})
export class Changelog {
  protected readonly entries: readonly ChangelogEntry[] = [
    changelog201 as ChangelogEntry,
    changelog200 as ChangelogEntry,
    changelog110 as ChangelogEntry,
    changelog101 as ChangelogEntry,
    changelog100 as ChangelogEntry,
    changelog060 as ChangelogEntry,
    changelog050 as ChangelogEntry,
    changelog042 as ChangelogEntry,
    changelog041 as ChangelogEntry,
    changelog040 as ChangelogEntry,
    changelog030 as ChangelogEntry,
    changelog020 as ChangelogEntry,
    changelog010 as ChangelogEntry,
  ];

  protected readonly open = signal<ReadonlySet<string>>(new Set());

  protected toggle(id: string): void {
    this.open.update((open) => {
      const next = new Set(open);

      if (!next.delete(id)) next.add(id);

      return next;
    });
  }

  protected codeOf({ code = [], comparison }: ChangelogHighlight): readonly ChangelogCodeExample[] {
    return comparison
      ? [
          ...code,
          { ...comparison.before, title: `${comparison.beforeTitle}: ${comparison.before.title}` },
          { ...comparison.after, title: `${comparison.afterTitle}: ${comparison.after.title}` },
        ]
      : code;
  }

  protected badgeVariant(kind: string): FrBadgeVariant {
    switch (kind) {
      case 'Added':
        return 'success';
      case 'Breaking':
        return 'destructive';
      case 'Changed':
        return 'secondary';
      default:
        return 'outline';
    }
  }
}
