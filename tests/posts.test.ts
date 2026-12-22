import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';

const post = (title: string) => `---
title: ${title}
description: A post with a shared slug.
pubDate: 2020-01-01
slug: shared-slug
---
Text.
`;

test('stops the build when two posts share a slug and names both files', async (t) => {
  await assert.rejects(
    buildSite(t, post('First'), undefined, {
      'site/content/posts/slug-twin.md': post('Second'),
    }),
    (error: Error & { stderr?: string }) => {
      const output = `${error.message}\n${error.stderr ?? ''}`;
      assert.match(output, /shared-slug/);
      assert.match(output, /canonical-regression/);
      assert.match(output, /slug-twin/);
      return true;
    }
  );
});

test('stops the build when a post slug matches the dated address of another post', async (t) => {
  await assert.rejects(
    buildSite(
      t,
      `---
title: Explicit
description: A post whose slug looks like a dated address.
pubDate: 2021-05-05
slug: 2020-01-01-dated-twin
---
Text.
`,
      undefined,
      {
        'site/content/posts/dated-twin.md': `---
title: Dated
description: A post addressed by its date and file name.
pubDate: 2020-01-01
---
Text.
`,
      }
    ),
    (error: Error & { stderr?: string }) => {
      const output = `${error.message}\n${error.stderr ?? ''}`;
      assert.match(output, /2020-01-01-dated-twin/);
      assert.match(output, /dated-twin\.md/);
      return true;
    }
  );
});

test('stops the build when tags differ only in letter case and names both spellings', async (t) => {
  const tagged = (tag: string) => `---
title: Tagged ${tag}
description: A post with a tag.
pubDate: 2020-01-01
tags: [${tag}]
---
Text.
`;
  await assert.rejects(
    buildSite(t, tagged('Case-Twin'), undefined, {
      'site/content/posts/case-twin.md': tagged('case-twin'),
    }),
    (error: Error & { stderr?: string }) => {
      const output = `${error.message}\n${error.stderr ?? ''}`;
      assert.match(output, /Case-Twin/);
      assert.match(output, /case-twin/);
      return true;
    }
  );
});
