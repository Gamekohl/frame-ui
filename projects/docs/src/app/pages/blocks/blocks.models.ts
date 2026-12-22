import catalog from '../../../../public/content/blocks/blocks.json';

export type BlockDefinition = {
  readonly id: string;
  readonly category: string;
  readonly title: string;
  readonly description: string;
  readonly componentName: string;
};

export type BlockCategory = {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly icon: string;
  readonly blocks: readonly BlockDefinition[];
};

export const BLOCK_CATEGORIES: readonly BlockCategory[] = catalog;
