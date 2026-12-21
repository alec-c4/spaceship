<script lang="ts">
  import { onMount } from 'svelte';
  import { SITE } from '@/config';
  import { getMessages } from '@/lib/i18n';
  import { getMermaidConfig } from '@/lib/mermaid-config';

  interface Props {
    chart: string;
  }

  let { chart }: Props = $props();
  let pageLang = $state(SITE.lang);
  const messages = $derived(getMessages(pageLang));
  let svgContent = $state('');
  let error = $state('');
  let mermaidModule: typeof import('mermaid') | null = null;

  async function renderDiagram() {
    if (!mermaidModule) return;

    const mermaid = mermaidModule.default;
    const isDark = document.documentElement.classList.contains('dark');

    mermaid.initialize(getMermaidConfig(isDark));

    try {
      const { svg } = await mermaid.render('mermaid-' + Math.random().toString(36).slice(2), chart);
      svgContent = svg;
      error = '';
    } catch (err) {
      console.error('Mermaid rendering error:', err);
      error = String(err);
    }
  }

  onMount(() => {
    pageLang = document.documentElement.lang;
    let observer: MutationObserver | undefined;

    (async () => {
      try {
        mermaidModule = await import('mermaid');
        await renderDiagram();

        // Watch for theme changes
        observer = new MutationObserver((mutations) => {
          for (const mutation of mutations) {
            if (mutation.attributeName === 'class') {
              renderDiagram();
              break;
            }
          }
        });

        observer.observe(document.documentElement, { attributes: true });
      } catch (err) {
        console.error('Mermaid loading error:', err);
        error = String(err);
      }
    })();

    return () => {
      if (observer) observer.disconnect();
    };
  });
</script>

{#if error}
  <div class="my-6 p-4 rounded-lg bg-destructive/10 text-destructive border border-destructive/20">
    <pre class="text-xs whitespace-pre-wrap">{error}</pre>
  </div>
{:else if !svgContent}
  <div
    class="flex items-center justify-center p-16 bg-muted/20 rounded-xl border border-dashed border-border/50 animate-pulse transition-all"
  >
    <div class="flex flex-col items-center gap-3">
      <div
        class="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin"
      ></div>
      <div role="status" class="text-xs text-muted-foreground font-medium uppercase tracking-wider">
        {messages.generatingDiagram}
      </div>
    </div>
  </div>
{:else}
  <div
    class="mermaid-container my-10 flex justify-center bg-card p-10 rounded-2xl border border-border/60 shadow-lg overflow-hidden transition-all duration-500 ease-in-out"
  >
    {@html svgContent}
  </div>
{/if}

<style>
  .mermaid-container :global(svg) {
    max-width: 100%;
    height: auto;
  }
</style>
