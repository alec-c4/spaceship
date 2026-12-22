/// <reference types="astro/client" />
/// <reference path="../.astro/types.d.ts" />

// svelte-check type-checks the .ts files that import .astro components, but cannot read .astro
// files. astro check resolves those imports to their real types, so it never uses this fallback.
declare module '*.astro' {
  const Component: (props: Record<string, unknown>) => unknown;
  export default Component;
}
