import { ChangeDetectionStrategy, Component } from '@angular/core';

type RoadmapAction = {
  readonly label: string;
  readonly link: string;
};

type RoadmapItem = {
  readonly title: string;
  readonly description: string;
  readonly actions?: RoadmapAction[];
};

type RoadmapGroup = {
  readonly title: string;
  readonly description: string;
  readonly items: readonly RoadmapItem[];
};

@Component({
  selector: 'app-roadmap',
  templateUrl: './roadmap.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Roadmap {
  protected readonly groups: readonly RoadmapGroup[] = [
    {
      title: 'In Progress',
      description: 'Work that is actively being shaped, implemented, or refined.',
      items: [
        {
          title: 'Templates and Blocks',
          description:
            'Building ready-to-use UI patterns and composed blocks on top of the component primitives.',
        },
      ],
    },
    {
      title: 'Planned',
      description: 'Items that are part of the current direction but not finished yet.',
      items: [
        {
          title: 'Select Component Advanced Features',
          description: 'Support for Lazy/Async Loading, Search',
        },
        {
          title: 'Extend Accessibility',
          description:
            'A focused review of keyboard behavior, labels, roles, focus states, and screen reader output.',
        },
        {
          title: 'MCP Integration',
          description:
            'A structured way for AI tools to read component APIs, examples, and usage rules.',
        },
      ],
    },
    {
      title: 'Future',
      description: 'Ideas that need more validation before they become committed work.',
      items: [
        {
          title: 'Contributing',
          description: "If you'd like to contribute, hit me up per mail or Discord @gamekohl.",
          actions: [
            {
              label: 'Send an email',
              link: 'mailto:hello@frame-ui.com',
            },
          ],
        },
      ],
    },
  ];
}
