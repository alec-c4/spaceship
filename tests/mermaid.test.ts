import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMermaid } from 'mermaid';
import { getMermaidConfig } from '../src/lib/mermaid-config.ts';

for (const dark of [false, true]) {
  test(`renders a labeled flowchart in the ${dark ? 'dark' : 'light'} theme`, async () => {
    const mermaid = createMermaid();
    mermaid.initialize(getMermaidConfig(dark));
    const result = await mermaid.render('diagram', 'flowchart LR\n A[Start] -->|Next| B[End]');
    assert.match(result.svg, /^<svg /);
    for (const label of ['Start', 'Next', 'End']) assert.ok(result.svg.includes(label));
    assert.ok(result.width > 0 && result.height > 0);
    assert.deepEqual(result.warnings, []);
    assert.ok(result.svg.includes(dark ? '#D1D5DC' : '#94a3b8'));
  });
}

test('rejects incomplete flowchart syntax', async () => {
  const mermaid = createMermaid();
  mermaid.initialize(getMermaidConfig(false));
  await assert.rejects(() => mermaid.render('invalid', 'flowchart LR\n A -->'));
});
