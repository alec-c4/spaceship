<script lang="ts">
  import { getMessages } from '@/lib/i18n';

  let { lang }: { lang: string } = $props();
  const messages = $derived(getMessages(lang));
  import { onMount } from 'svelte';
  import { uiState } from '@/lib/ui.svelte';

  let mounted = $state(false);

  function handleKeydown(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      uiState.openSearch();
    }
  }

  onMount(() => {
    mounted = true;
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  });
</script>

<button
  disabled={!mounted}
  onclick={(event) => {
    // Safari does not focus a clicked button, so the dialog would return focus to the page.
    event.currentTarget.focus();
    uiState.openSearch();
  }}
  class="group flex items-center gap-2 px-3 py-2 rounded-md bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground transition-all duration-200 border border-transparent hover:border-border/50"
  aria-label={messages.search}
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    class="opacity-70 group-hover:opacity-100 transition-opacity"
  >
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
  </svg>
  <span class="hidden sm:inline-block text-xs font-semibold opacity-80 group-hover:opacity-100">
    {messages.search}
  </span>
  <kbd
    class="hidden lg:inline-flex h-5 items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-xs font-medium text-muted-foreground ml-2"
  >
    <span class="text-xs">⌘</span>K
  </kbd>
</button>
