import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NgClass } from '@angular/common';
import {
  FrBadge,
  FrButton,
  FrCard,
  FrCardContent,
  FrCardHeader,
  FrCardTitle,
  FrCornerHandles,
} from '@frame-ui-ng/components';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  tablerArrowRight,
  tablerBolt,
  tablerCheck,
  tablerCircleDashed,
  tablerHammer,
  tablerLayersIntersect,
  tablerMail,
  tablerPalette,
  tablerRocket,
  tablerSparkles,
  tablerTools,
} from '@ng-icons/tabler-icons';

type RoadmapStatus = 'In progress' | 'Planned' | 'Exploring' | 'Indeterminate';

type RoadmapAction = {
  readonly icon: string;
  readonly link: string;
};

type RoadmapItem = {
  readonly title: string;
  readonly description: string;
  readonly status: RoadmapStatus;
  readonly actions?: RoadmapAction[];
};

type RoadmapGroup = {
  readonly title: string;
  readonly description: string;
  readonly status: RoadmapStatus;
  readonly items: readonly RoadmapItem[];
};

@Component({
  selector: 'app-roadmap',
  imports: [
    NgClass,
    FrBadge,
    FrCard,
    FrCardContent,
    FrCardHeader,
    FrCardTitle,
    NgIcon,
    FrButton,
    FrCornerHandles,
  ],
  templateUrl: './roadmap.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [
    provideIcons({
      tablerArrowRight,
      tablerBolt,
      tablerCheck,
      tablerCircleDashed,
      tablerHammer,
      tablerLayersIntersect,
      tablerPalette,
      tablerRocket,
      tablerSparkles,
      tablerTools,
      tablerMail,
    }),
  ],
})
export class Roadmap {
  protected readonly groups: readonly RoadmapGroup[] = [
    {
      title: 'In Progress',
      description: 'Work that is actively being shaped, implemented, or refined.',
      status: 'In progress',
      items: [
        {
          title: 'Templates and Blocks',
          description:
            'Building ready-to-use UI patterns and composed blocks on top of the component primitives.',
          status: 'In progress',
        },
      ],
    },
    {
      title: 'Planned',
      description: 'Items that are part of the current direction but not finished yet.',
      status: 'Planned',
      items: [
        {
          title: 'Select Component Advanced Features',
          description: 'Support for Lazy/Async Loading, Search',
          status: 'Planned',
        },
        {
          title: 'Extend Accessibility',
          description:
            'A focused review of keyboard behavior, labels, roles, focus states, and screen reader output.',
          status: 'Planned',
        },
        {
          title: 'MCP Integration',
          description:
            'A structured way for AI tools to read component APIs, examples, and usage rules.',
          status: 'Planned',
        },
      ],
    },
    {
      title: 'Future',
      description: 'Ideas that need more validation before they become committed work.',
      status: 'Exploring',
      items: [
        {
          title: 'Contributing',
          description: "If you'd like to contribute, hit me up per mail or Discord @gamekohl.",
          status: 'Exploring',
          actions: [
            {
              icon: 'tablerMail',
              link: 'mailto:hello@frame-ui.com',
            },
          ],
        },
      ],
    },
  ];
}
