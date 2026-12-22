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
      title: 'Planned',
      description: 'Items that are part of the current direction but not finished yet.',
      items: [
        {
          title: 'Screen reader review',
          description:
            'Automated checks run on every component. Next is a manual pass with NVDA and VoiceOver.',
        },
        {
          title: 'More blocks',
          description: 'Further ready-made screens for the CLI, built from the same components.',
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
