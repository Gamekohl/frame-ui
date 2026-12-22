import { ADMINISTRATION_TEMPLATE_PAGES } from '../../../../../templates/administration/shared/commerce-admin-template.registry';
import { STORE_TEMPLATE_PAGES } from '../../../../../templates/store/shared/commerce-admin-template.registry';

export const SITE_NAME = 'FrameUI';
export const SITE_URL = 'https://frame-ui.com';
export const DEFAULT_IMAGE_PATH = '/hero.jpg';
export const LOGO_PATH = '/favicon.png';

export interface SeoMetadata {
  readonly title: string;
  readonly description: string;
  readonly path: string;
  readonly imagePath?: string;
  readonly robots?: string;
}

interface ComponentSeoEntry {
  readonly name: string;
  readonly summary: string;
}

export const DEFAULT_SEO: SeoMetadata = {
  title: 'FrameUI - Angular Component Library with Design Tokens',
  description:
    'Open source Angular component library with accessible, signal-based components, charts, blocks, and templates. Theme everything with CSS design tokens.',
  path: '/',
};

/** Unknown URLs must never claim to be another page, otherwise search engines treat them as duplicates. */
const NOT_FOUND_SEO: SeoMetadata = {
  title: `Page not found | ${SITE_NAME}`,
  description: 'This page does not exist. Browse the FrameUI components, charts, and documentation instead.',
  path: '/404',
  robots: 'noindex, follow',
};

const STATIC_ROUTES = {
  '/': DEFAULT_SEO,
  '/docs/overview': {
    title: `Angular UI Library Overview | ${SITE_NAME}`,
    description:
      'Learn how FrameUI organizes Angular components, design tokens, accessibility, theming, and examples for production interfaces.',
    path: '/docs/overview',
  },
  '/docs/installation': {
    title: `Install FrameUI in an Angular App | ${SITE_NAME}`,
    description:
      'Install FrameUI packages and configure styles, providers, and imports in an Angular application.',
    path: '/docs/installation',
  },
  '/docs/cli': {
    title: `Angular CLI Tool for Setup, Blocks, and Forms | ${SITE_NAME}`,
    description:
      'Set up FrameUI in an Angular app, copy finished screens, generate typed forms, tables, and modals, and find missing imports from the command line.',
    path: '/docs/cli',
  },
  '/docs/theming': {
    title: `Theming Angular Components with CSS Variables | ${SITE_NAME}`,
    description:
      'Customize FrameUI themes with design tokens, dark mode, CSS variables, and scoped component overrides.',
    path: '/docs/theming',
  },
  '/docs/components': {
    title: `Angular UI Components | ${SITE_NAME}`,
    description:
      'Browse the FrameUI Angular component catalog, including actions, forms, overlays, navigation, feedback, and data display primitives.',
    path: '/docs/components',
  },
  '/docs/theme-tokens': {
    title: `Design Tokens Reference | ${SITE_NAME}`,
    description:
      'Look up the FrameUI design tokens for colors, density, radii, shadows, and component styling, with their default values.',
    path: '/docs/theme-tokens',
  },
  '/docs/mcp': {
    title: `MCP Server for Angular Components | ${SITE_NAME}`,
    description:
      'Connect Claude Code, Cursor, or VS Code to FrameUI, so AI tools read the real Angular component APIs and ready-made screens.',
    path: '/docs/mcp',
  },
  '/docs/roadmap': {
    title: `Roadmap | ${SITE_NAME}`,
    description:
      'Follow the FrameUI roadmap for planned Angular components, documentation improvements, theming work, and tooling updates.',
    path: '/docs/roadmap',
  },
  '/docs/changelog': {
    title: `Changelog and Releases | ${SITE_NAME}`,
    description:
      'Read what changed in each FrameUI release: new Angular components, fixes, breaking changes, and upgrade steps.',
    path: '/docs/changelog',
  },
  '/docs/utilities/corner-handles': {
    title: `Corner Handles Utility | ${SITE_NAME}`,
    description:
      'Add blueprint-style FrameUI corner handles to Angular components, custom containers, and documentation surfaces.',
    path: '/docs/utilities/corner-handles',
  },
  '/charts/introduction': {
    title: `Angular Charts Library | ${SITE_NAME}`,
    description:
      'Add area, bar, line, pie, donut, heatmap, sparkline, and radial charts to Angular apps with one component that follows your design tokens.',
    path: '/charts/introduction',
  },
  '/blocks/authentication': {
    title: `Angular Login and Signup Form Blocks | ${SITE_NAME}`,
    description:
      'Copy complete Angular authentication screens: login, signup, password reset, and two-factor verification with reactive forms.',
    path: '/blocks/authentication',
  },
  '/blocks/dashboard': {
    title: `Angular Dashboard Blocks | ${SITE_NAME}`,
    description:
      'Copy complete Angular dashboard pages: app shell with sidebar, analytics with charts, team members, and account settings.',
    path: '/blocks/dashboard',
  },
  '/charts/area': {
    title: `Angular Area Chart | ${SITE_NAME}`,
    description:
      'Display volume, trends, and cumulative movement over time with FrameUI area chart examples.',
    path: '/charts/area',
  },
  '/charts/bar': {
    title: `Angular Bar Chart | ${SITE_NAME}`,
    description:
      'Compare grouped or single-series values across categories with FrameUI bar chart examples.',
    path: '/charts/bar',
  },
  '/charts/composed': {
    title: `Angular Composed Chart | ${SITE_NAME}`,
    description:
      'Combine area, bar, and line series in one FrameUI composed chart for dashboards with related performance metrics.',
    path: '/charts/composed',
  },
  '/charts/line': {
    title: `Angular Line Chart | ${SITE_NAME}`,
    description:
      'Show continuous trends and compare multiple series with FrameUI line chart examples.',
    path: '/charts/line',
  },
  '/charts/pie': {
    title: `Angular Pie Chart | ${SITE_NAME}`,
    description:
      'Represent part-to-whole relationships with token-aware FrameUI pie chart examples.',
    path: '/charts/pie',
  },
  '/charts/donut': {
    title: `Angular Donut Chart | ${SITE_NAME}`,
    description:
      'Show part-to-whole data with FrameUI donut chart examples, category legends, theme tokens, and compact dashboard layouts.',
    path: '/charts/donut',
  },
  '/charts/sparkline': {
    title: `Angular Sparkline Chart | ${SITE_NAME}`,
    description:
      'Use compact FrameUI sparkline charts for inline trends, KPI cards, small multiples, and dense operational dashboards.',
    path: '/charts/sparkline',
  },
  '/charts/heatmap': {
    title: `Angular Heatmap Chart | ${SITE_NAME}`,
    description:
      'Visualize activity, density, and calendar-style patterns with FrameUI heatmap and calendar heatmap chart examples.',
    path: '/charts/heatmap',
  },
  '/charts/radial': {
    title: `Angular Radial Chart | ${SITE_NAME}`,
    description:
      'Show progress, quota usage, and compact KPI completion with token-aware FrameUI radial chart examples.',
    path: '/charts/radial',
  },
} satisfies Record<string, SeoMetadata>;

const COMPONENTS = {
  accordion: {
    name: 'Accordion',
    summary: 'Composable disclosure primitives for progressive reveal content.',
  },
  alert: {
    name: 'Alert',
    summary: 'Contextual feedback blocks for status, caution, and system messaging.',
  },
  avatar: {
    name: 'Avatar',
    summary: 'Identity visuals with image, fallback, badge, and grouping patterns.',
  },
  badge: {
    name: 'Badge',
    summary: 'Small metadata labels for state, tags, and secondary status.',
  },
  button: {
    name: 'Button',
    summary: 'Action primitives with variants, loading, icon support, and sizing options.',
  },
  'button-group': {
    name: 'Button Group',
    summary: 'Grouped actions with shared borders and compact horizontal layouts.',
  },
  breadcrumb: {
    name: 'Breadcrumb',
    summary: 'Semantic navigation trails with links, current page, separators, ellipsis, and RTL support.',
  },
  calendar: {
    name: 'Calendar',
    summary:
      'Date and range selection with dropdown captions, week numbers, disabled dates, timezone formatting, and RTL support.',
  },
  card: {
    name: 'Card',
    summary:
      'Composable content surfaces with header, content, footer, actions, media, sizing, and spacing tokens.',
  },
  carousel: {
    name: 'Carousel',
    summary:
      'Composable scroll-snap carousel primitives with sizing, spacing, orientation, API, plugins, and RTL support.',
  },
  checkbox: {
    name: 'Checkbox',
    summary: 'Native form-compatible boolean input with token-based styling.',
  },
  chip: {
    name: 'Chip',
    summary:
      'Compact entries for filters, tags, and selected values, with an optional remove button.',
  },
  collapsible: {
    name: 'Collapsible',
    summary: 'Single-panel disclosure primitive for toggling additional content.',
  },
  command: {
    name: 'Command',
    summary: 'Searchable command menus and command palettes for quick actions.',
  },
  combobox: {
    name: 'Combobox',
    summary: 'Searchable single and multi-value selection with composable slots.',
  },
  'context-menu': {
    name: 'Context Menu',
    summary:
      'Right-click and long-press menus with actions, groups, submenus, shortcuts, checkbox and radio items.',
  },
  'confirm-modal': {
    name: 'Confirm Modal',
    summary:
      'Confirmation dialog primitives for destructive actions, exits, and important workflow decisions.',
  },
  'confirm-popover': {
    name: 'Confirm Popover',
    summary:
      'Anchored confirmation prompt that can attach to buttons, cards, rows, and custom trigger components.',
  },
  'date-picker': {
    name: 'Date Picker',
    summary:
      'Calendar-backed date and range picker with presets, editable input, time selection, RTL, and reactive forms support.',
  },
  'drag-drop': {
    name: 'Drag Drop',
    summary:
      'CDK-backed drag and drop primitives for sortable lists, connected lists, and swimlane boards.',
  },
  'dropdown-menu': {
    name: 'Dropdown Menu',
    summary: 'Menus with hover and click triggers, submenus, and keyboard support.',
  },
  empty: {
    name: 'Empty',
    summary: 'Composable empty states with media, title, description, actions, inputs, avatars, and RTL support.',
  },
  'hover-card': {
    name: 'Hover Card',
    summary:
      'Delayed hover previews for links and actions with configurable timing, positioning, styling, and RTL support.',
  },
  field: {
    name: 'Field',
    summary: 'Layout composition primitives for labels, descriptions, and errors.',
  },
  'file-upload': {
    name: 'File Upload',
    summary:
      'Drop zone and file list with type, size, and count limits and Angular forms support.',
  },
  input: {
    name: 'Input',
    summary: 'Native text input primitives with labeling and feedback patterns.',
  },
  'input-otp': {
    name: 'Input OTP',
    summary:
      'One-time password input with grouped slots, separators, paste support, patterns, and reactive forms compatibility.',
  },
  item: {
    name: 'Item',
    summary: 'Composable row primitive with media, content, descriptions, actions, grouping, links, sizing, and RTL support.',
  },
  kbd: {
    name: 'Kbd',
    summary:
      'Keys and key combinations for help texts and shortcut lists.',
  },
  menubar: {
    name: 'Menubar',
    summary:
      'Persistent application menu built on dropdown-menu primitives with groups, checkbox and radio items, submenus, shortcuts, icons, and RTL support.',
  },
  'navigation-menu': {
    name: 'Navigation Menu',
    summary:
      'Mega menu for site navigation with links, multi-column panels that size themselves, hover, touch, keyboard, and RTL support.',
  },
  'number-input': {
    name: 'Number Input',
    summary:
      'Number field with step buttons, limits, decimal steps, and Angular forms support.',
  },
  pagination: {
    name: 'Pagination',
    summary:
      'Page navigation primitives with previous, next, active links, ellipsis, disabled states, dropdown pairing, and RTL support.',
  },
  popover: {
    name: 'Popover',
    summary:
      'Anchored overlay content with trigger, close controls, alignment, controlled state, forms, custom styling, and RTL support.',
  },
  progress: {
    name: 'Progress',
    summary:
      'Accessible progress indicators with determinate, indeterminate, labeled, controlled, custom styling, and RTL patterns.',
  },
  'radio-group': {
    name: 'Radio Group',
    summary:
      'Native radio group primitives with descriptions, choice cards, fieldset grouping, reactive forms validation, custom styling, and RTL support.',
  },
  resizable: {
    name: 'Resizable',
    summary:
      'Accessible resizable panel groups with horizontal and vertical layouts, handles, nested groups, constraints, keyboard resizing, and RTL support.',
  },
  separator: {
    name: 'Separator',
    summary: 'Visual and semantic dividers with horizontal, vertical, decorative, custom styling, and RTL support.',
  },
  sheet: {
    name: 'Sheet',
    summary:
      'Edge-mounted dialog panels with sides, headers, descriptions, footers, scrollable content, programmatic opening, and RTL support.',
  },
  sidebar: {
    name: 'Sidebar',
    summary:
      'Composable application sidebars with provider state, variants, collapsible modes, menu primitives, rail, trigger, skeletons, and RTL support.',
  },
  skeleton: {
    name: 'Skeleton',
    summary: 'Composable loading placeholders with sizing inputs, shimmer animation, token styling, and RTL-friendly layouts.',
  },
  spinner: {
    name: 'Spinner',
    summary:
      'Portable loading indicator primitive with accessible status, decorative mode, size presets, token styling, and composition examples.',
  },
  stepper: {
    name: 'Stepper',
    summary:
      'Processes in several steps with numbered progress, panels, linear mode, and vertical layout.',
  },
  slider: {
    name: 'Slider',
    summary: 'Range input primitive with single, range, multiple thumb, vertical, controlled, RTL, and reactive forms support.',
  },
  modal: {
    name: 'Modal',
    summary: 'Dialog primitives powered by Angular CDK with trigger, close, layout, and programmatic opening support.',
  },
  select: {
    name: 'Select',
    summary: 'Button-triggered listbox selection built with composable primitives.',
  },
  switch: {
    name: 'Switch',
    summary: 'Native checkbox-based toggle control for boolean settings.',
  },
  table: {
    name: 'Table',
    summary:
      'CDK-backed table primitives with captions, headers, rows, footers, sticky columns, empty states, actions, and virtual scrolling support.',
  },
  tabs: {
    name: 'Tabs',
    summary: 'Composable tab panels with list, trigger, content, variants, icons, vertical layout, RTL, and router-link support.',
  },
  textarea: {
    name: 'Textarea',
    summary: 'Native multi-line text input with invalid, disabled, RTL, and Field composition support.',
  },
  toggle: {
    name: 'Toggle',
    summary: 'Two-state button primitive with pressed state, variants, sizing, icons, labels, and reactive forms support.',
  },
  tooltip: {
    name: 'Tooltip',
    summary: 'Hover and focus hints with side, alignment, delay, keyboard dismissal, arrow variants, and RTL support.',
  },
  tree: {
    name: 'Tree',
    summary:
      'Nested data such as folders, with selection, keyboard support, custom nodes, and loading on demand.',
  },
  toast: {
    name: 'Toast',
    summary: 'Stackable notifications with variants, actions, loading states, dismissal controls, positions, and RTL support.',
  },
  'virtual-scroll': {
    name: 'Virtual Scroll',
    summary: 'Reusable fixed-row virtualization primitives for large data sets.',
  },
} satisfies Record<string, ComponentSeoEntry>;

const COMPONENT_ROUTES = Object.fromEntries(
  Object.entries(COMPONENTS).map(([slug, component]) => [
    `/docs/components/${slug}`,
    {
      title: `Angular ${component.name} Component | ${SITE_NAME}`,
      description: `Angular ${component.name.toLowerCase()} component with live examples and code. ${component.summary}`,
      path: `/docs/components/${slug}`,
    },
  ]),
) as Record<string, SeoMetadata>;

// Only the entry page of each template is meant for search. The other screens are demo data.
const TEMPLATE_ENTRY_ROUTES: Record<string, SeoMetadata> = {
  '/templates/store/overview': {
    title: `Angular E-Commerce Admin Template | ${SITE_NAME}`,
    description:
      'Free Angular store admin template with overview, product catalog, inventory, orders, and supplier screens. Runs as a standalone application.',
    path: '/templates/store/overview',
  },
  '/templates/administration/user-management': {
    title: `Angular Admin Template for Users and Roles | ${SITE_NAME}`,
    description:
      'Free Angular administration template with user management, roles and permissions, audit log, and settings. Runs as a standalone application.',
    path: '/templates/administration/user-management',
  },
};

const TEMPLATE_ROUTES = Object.fromEntries(
  [...STORE_TEMPLATE_PAGES, ...ADMINISTRATION_TEMPLATE_PAGES].map((page) => [
    page.path,
    {
      title: `${page.label} Template | ${SITE_NAME}`,
      description: page.description,
      path: page.path,
      robots: 'noindex, follow',
    },
  ]),
) as Record<string, SeoMetadata>;

const SEO_ROUTES: Record<string, SeoMetadata> = {
  ...STATIC_ROUTES,
  ...COMPONENT_ROUTES,
  ...TEMPLATE_ROUTES,
  ...TEMPLATE_ENTRY_ROUTES,
};

export function getSeoForPath(path: string): SeoMetadata {
  return SEO_ROUTES[normalizePath(path)] ?? NOT_FOUND_SEO;
}

export function normalizePath(path: string): string {
  const [pathname = '/'] = path.split(/[?#]/);
  const normalized = pathname || '/';

  if (normalized !== '/' && normalized.endsWith('/')) {
    return normalized.slice(0, -1);
  }

  return normalized;
}
