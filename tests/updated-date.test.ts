import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';

const post = (fields: string) => `---
title: Updated fixture
description: A post that changed after it was published.
${fields}
---
Text.
`;

test('stops the build when a post was updated before it was published', async (t) => {
  await assert.rejects(
    buildSite(t, post('pubDate: 2021-05-05\nupdatedDate: 2021-05-04')),
    (error: Error & { stderr?: string }) => {
      const output = `${error.message}\n${error.stderr ?? ''}`;
      assert.match(output, /updatedDate/);
      assert.match(output, /canonical-regression/);
      return true;
    }
  );
});
