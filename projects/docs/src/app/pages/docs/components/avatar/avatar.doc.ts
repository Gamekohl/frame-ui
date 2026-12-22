import { ComponentDoc } from '../../shared/models/component-doc.model';
import {
  AVATAR_PREVIEW_IMAGE,
  AvatarPreviewConfig,
  DocsAvatarPreviewComponent,
} from './previews/avatar-preview';

const avatarImportsCode = `import { FrAvatarModule } from '@frame-ui-ng/components/avatar';`;

const heroConfig: AvatarPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-6',
  avatars: [
    {
      imageSrc: AVATAR_PREVIEW_IMAGE,
      fallback: 'SC',
      alt: 'Sarah Chen',
      size: 'lg',
      badge: '4',
    },
    {
      imageSrc: AVATAR_PREVIEW_IMAGE,
      fallback: 'MT',
      alt: 'Maya Torres',
      size: 'md',
    },
    {
      brokenImage: true,
      fallback: 'JR',
      alt: 'Jordan Reed',
      size: 'md',
    },
    {
      icon: '@',
      alt: 'Generic account avatar',
      size: 'md',
    },
  ],
};

const basicConfig: AvatarPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-6',
  avatars: [
    {
      imageSrc: AVATAR_PREVIEW_IMAGE,
      fallback: 'SC',
      alt: 'Sarah Chen',
      size: 'md',
    },
  ],
};

const fallbackConfig: AvatarPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-6',
  avatars: [
    {
      brokenImage: true,
      fallback: 'JR',
      alt: 'Jordan Reed',
      size: 'md',
    },
    {
      icon: '@',
      alt: 'Generic account avatar',
      size: 'md',
    },
  ],
};

const sizesConfig: AvatarPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-6',
  avatars: [
    {
      imageSrc: AVATAR_PREVIEW_IMAGE,
      fallback: 'SC',
      alt: 'Sarah Chen',
      size: 'xs',
    },
    {
      imageSrc: AVATAR_PREVIEW_IMAGE,
      fallback: 'MT',
      alt: 'Maya Torres',
      size: 'sm',
    },
    {
      imageSrc: AVATAR_PREVIEW_IMAGE,
      fallback: 'JR',
      alt: 'Jordan Reed',
      size: 'md',
    },
    {
      imageSrc: AVATAR_PREVIEW_IMAGE,
      fallback: 'NS',
      alt: 'Nina Shah',
      size: 'lg',
    },
  ],
};

const badgeConfig: AvatarPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-6',
  avatars: [
    {
      imageSrc: AVATAR_PREVIEW_IMAGE,
      fallback: 'MT',
      alt: 'Maya Torres',
      size: 'lg',
      badge: '9',
    },
  ],
};

const groupConfig: AvatarPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-6',
  group: {
    size: 'md',
    expandOnHover: true,
    countLabel: '+3',
    members: [
      {
        imageSrc: AVATAR_PREVIEW_IMAGE,
        fallback: 'SC',
        alt: 'Sarah Chen',
      },
      {
        imageSrc: AVATAR_PREVIEW_IMAGE,
        fallback: 'MT',
        alt: 'Maya Torres',
      },
      {
        brokenImage: true,
        fallback: 'JR',
        alt: 'Jordan Reed',
      },
    ],
  },
};

const inspectorConfig: AvatarPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-6',
  avatars: [
    {
      imageSrc: AVATAR_PREVIEW_IMAGE,
      fallback: 'SC',
      alt: 'Sarah Chen',
      size: 'md',
      badge: '4',
      tokenPrefix: 'hero',
    },
    {
      brokenImage: true,
      fallback: 'JR',
      alt: 'Jordan Reed',
      size: 'md',
      tokenPrefix: 'fallback',
    },
  ],
  group: {
    size: 'md',
    expandOnHover: true,
    countLabel: '+2',
    tokenPrefix: 'group',
    members: [
      {
        imageSrc: AVATAR_PREVIEW_IMAGE,
        fallback: 'MT',
        alt: 'Maya Torres',
      },
      {
        imageSrc: AVATAR_PREVIEW_IMAGE,
        fallback: 'NS',
        alt: 'Nina Shah',
      },
    ],
  },
};

const customStylingConfig: AvatarPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-6',
  style: `--frame-avatar-radius: var(--frame-radius-lg);
--frame-avatar-bg: color-mix(in srgb, var(--frame-primary) 10%, var(--frame-surface));
--frame-avatar-border: color-mix(in srgb, var(--frame-primary) 22%, transparent);
--frame-avatar-color: var(--frame-primary);
--frame-avatar-group-overlap: 0.875rem;`,
  avatars: [
    {
      imageSrc: AVATAR_PREVIEW_IMAGE,
      fallback: 'NS',
      alt: 'Nina Shah',
      size: 'md',
      badge: '2',
    },
  ],
  group: {
    size: 'md',
    countLabel: '+1',
    members: [
      {
        imageSrc: AVATAR_PREVIEW_IMAGE,
        fallback: 'SC',
        alt: 'Sarah Chen',
      },
      {
        brokenImage: true,
        fallback: 'JR',
        alt: 'Jordan Reed',
      },
    ],
  },
};

export const AVATAR_DOC: ComponentDoc = {
  slug: 'avatar',
  breadcrumb: 'Components / Avatar',

  hero: {
    id: 'avatar-hero',
    title: 'Preview',
    preview: {
      component: DocsAvatarPreviewComponent,
      inputs: {
        config: heroConfig,
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info avatar',
    },
    manual: {
      steps: [
        {
          title: 'Import the avatar primitives your view needs.',
          code: {
            language: 'ts',
            code: `import { FrAvatarModule } from '@frame-ui-ng/components/avatar';`,
          },
        },
      ],
    },
  },

  usage: [
    {
      language: 'ts',
      code: avatarImportsCode,
    },
    {
      language: 'html',
      code: `<span frAvatar size="md">
  <img frAvatarImage src="data:image/svg+xml;utf8,..." alt="Sarah Chen" />
  <span frAvatarFallback>SC</span>
</span>`,
    },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsAvatarPreviewComponent,
      containerClass: 'block',
      inputs: {
        config: inspectorConfig,
      },
      inspectorTargets: [
        {
          id: 'root',
          label: 'Avatar shell',
          selector: '[data-token-target="hero-root"]',
          tokens: [
            '--frame-avatar-size',
            '--frame-avatar-radius',
            '--frame-avatar-bg',
            '--frame-avatar-border',
            '--frame-avatar-color',
          ],
        },
        {
          id: 'fallback',
          label: 'Fallback content',
          selector: '[data-token-target="fallback-fallback"]',
          tokens: [
            '--frame-avatar-color',
          ],
        },
        {
          id: 'group',
          label: 'Avatar group',
          selector: '[data-token-target="group-group"]',
          tokens: [
            '--frame-avatar-group-overlap',
          ],
        },
      ],
    },
  },

  styling: {
    description: 'Set the variables on a wrapper, so only the components inside it change.',
    preview: {
      id: 'custom-styling-preview',
      title: 'Custom Styling Preview',
      description: 'The same component with a few variables set.',
      preview: {
        component: DocsAvatarPreviewComponent,
        inputs: {
          config: customStylingConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: avatarImportsCode,
        },
        {
          language: 'html',
          code: `<div class="team-avatar-surface">
  <span frAvatar size="md">
    <img frAvatarImage src="data:image/svg+xml;utf8,..." alt="Nina Shah" />
    <span frAvatarFallback>NS</span>
    <span frAvatarBadge>2</span>
  </span>

  <div frAvatarGroup size="md">
    <span frAvatar>
      <img frAvatarImage src="data:image/svg+xml;utf8,..." alt="Sarah Chen" />
      <span frAvatarFallback>SC</span>
    </span>
    <span frAvatar>
      <span frAvatarFallback>JR</span>
    </span>
    <span frAvatarGroupCount>+1</span>
  </div>
</div>`,
        },
        {
          language: 'css',
          code: `.team-avatar-surface {
${customStylingConfig.style}
}`,
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description:
        'Use an image with a fallback so the avatar still renders meaningful identity when the image is missing or fails.',
      preview: {
        component: DocsAvatarPreviewComponent,
        inputs: {
          config: basicConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: avatarImportsCode,
        },
        {
          language: 'html',
          code: `<span frAvatar size="md">
  <img frAvatarImage src="data:image/svg+xml;utf8,..." alt="Sarah Chen" />
  <span frAvatarFallback>SC</span>
</span>`,
        },
      ],
    },
    {
      id: 'fallback',
      title: 'Fallbacks',
      description:
        'Fallback initials and icon-only avatars cover broken images, generic accounts, and not-yet-uploaded profiles.',
      preview: {
        component: DocsAvatarPreviewComponent,
        inputs: {
          config: fallbackConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: avatarImportsCode,
        },
        {
          language: 'html',
          code: `<span frAvatar>
  <img frAvatarImage src="" alt="Jordan Reed" />
  <span frAvatarFallback>JR</span>
</span>

<span frAvatar>
  <span frAvatarIcon>@</span>
</span>`,
        },
      ],
    },
    {
      id: 'sizes',
      title: 'Sizes',
      description:
        'Choose from `xs`, `sm`, `md`, and `lg` to match dense lists, cards, or larger profile surfaces.',
      preview: {
        component: DocsAvatarPreviewComponent,
        inputs: {
          config: sizesConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: avatarImportsCode,
        },
        {
          language: 'html',
          code: `<span frAvatar size="xs">
  <span frAvatarFallback>SC</span>
</span>

<span frAvatar size="sm">
  <span frAvatarFallback>MT</span>
</span>

<span frAvatar size="md">
  <span frAvatarFallback>JR</span>
</span>

<span frAvatar size="lg">
  <span frAvatarFallback>NS</span>
</span>`,
        },
      ],
    },
    {
      id: 'badge',
      title: 'Badges',
      description:
        'Badges work well for unread counts, online markers, or lightweight secondary status attached to a person.',
      preview: {
        component: DocsAvatarPreviewComponent,
        inputs: {
          config: badgeConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: avatarImportsCode,
        },
        {
          language: 'html',
          code: `<span frAvatar size="lg">
  <img frAvatarImage src="data:image/svg+xml;utf8,..." alt="Maya Torres" />
  <span frAvatarFallback>MT</span>
  <span frAvatarBadge>9</span>
</span>`,
        },
      ],
    },
    {
      id: 'group',
      title: 'Groups',
      description:
        'Group avatars when several people share ownership of a task, thread, or document, and expand them on hover when overlap should relax.',
      preview: {
        component: DocsAvatarPreviewComponent,
        inputs: {
          config: groupConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: avatarImportsCode,
        },
        {
          language: 'html',
          code: `<div frAvatarGroup size="md" expandOnHover>
  <span frAvatar>
    <img frAvatarImage src="data:image/svg+xml;utf8,..." alt="Sarah Chen" />
    <span frAvatarFallback>SC</span>
  </span>

  <span frAvatar>
    <img frAvatarImage src="data:image/svg+xml;utf8,..." alt="Maya Torres" />
    <span frAvatarFallback>MT</span>
  </span>

  <span frAvatar>
    <span frAvatarFallback>JR</span>
  </span>

  <span frAvatarGroupCount>+3</span>
</div>`,
        },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens: `
  --frame-avatar-size: 2.5rem;
  --frame-avatar-radius: var(--frame-radius-full);
  --frame-avatar-bg: var(--frame-muted);
  --frame-avatar-color: var(--frame-muted-foreground);
  --frame-avatar-border: transparent;
  --frame-avatar-group-overlap: 0.625rem;
  `,
};

