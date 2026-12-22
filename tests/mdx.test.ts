import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';

test('renders the components that the engine offers to MDX posts', async (t) => {
  const fixture = await buildSite(
    t,
    `---
title: Placeholder
description: A placeholder post.
pubDate: 2020-01-01
---
Text.
`,
    undefined,
    {
      'site/content/posts/mdx-fixture.mdx': `---
title: MDX fixture
description: A post that uses the public components.
pubDate: 2020-01-01
slug: mdx-fixture
---
import { Mermaid } from '@/mdx';

<Mermaid client:visible chart="flowchart LR\\n A --> B" />
`,
    }
  );
  const html = await readFile(path.join(fixture, 'dist/posts/mdx-fixture/index.html'), 'utf8');
  assert.match(html, /<astro-island[^>]*component-export="Mermaid"/);
});
