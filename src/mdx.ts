// Components that MDX posts may import: `import { Mermaid } from '@/mdx';`.
// These names are a stable interface of the engine. Other files in src/ can be renamed or removed
// by any update, so posts should not import them directly.
export { default as Mermaid } from './components/Mermaid.svelte';
