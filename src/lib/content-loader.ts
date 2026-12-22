import { existsSync } from 'node:fs';
import type { Loader, LoaderContext } from 'astro/loaders';

/**
 * Stops the content sync when two files produce the same entry id, for example two posts with the
 * same frontmatter slug. Astro's glob loader would otherwise keep one of them without an error.
 */
export function withUniqueIds(loader: Loader): Loader {
  return {
    ...loader,
    load(context: LoaderContext) {
      const files = new Map<string, string>();
      const store: LoaderContext['store'] = Object.create(context.store);
      store.set = (entry) => {
        const previous = files.get(entry.id);
        // A previous file that no longer exists was renamed while the dev server was running.
        if (previous && entry.filePath && previous !== entry.filePath && existsSync(previous)) {
          throw new Error(
            `Two ${context.collection} entries have the id "${entry.id}": ${previous} and ${entry.filePath}. Give each file its own slug.`
          );
        }
        if (entry.filePath) files.set(entry.id, entry.filePath);
        return context.store.set(entry);
      };
      return loader.load({ ...context, store });
    },
  };
}
