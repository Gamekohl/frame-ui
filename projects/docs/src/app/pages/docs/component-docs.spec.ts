import catalog from '../../../../public/content/components/components.json';
import { COMPONENT_DOCS } from './component-docs';

describe('COMPONENT_DOCS', () => {
  it('has a preview for every component in the catalog', async () => {
    for (const { slug } of catalog) {
      const doc = await COMPONENT_DOCS[slug]?.();

      expect(doc?.slug, slug).toBe(slug);
      expect(doc?.hero?.preview, slug).toBeDefined();
    }
  });
});
