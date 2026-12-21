<script lang="ts">
  import { onMount } from 'svelte';
  import { uiState } from '@/lib/ui.svelte';
  import { getMessages } from '@/lib/i18n';

  let { lang = 'en' }: { lang?: string } = $props();
  const messages = $derived(getMessages(lang));
  let dialog: HTMLDialogElement;

  interface Post {
    id: string;
    data: {
      title: string;
      description: string;
    };
  }

  let posts = $state<Post[]>([]);
  let query = $state('');
  let loading = $state(false);
  let failed = $state(false);
  const controller = new AbortController();

  let filteredPosts = $derived(
    query.length > 0
      ? posts.filter(
          (post) =>
            post.data.title.toLowerCase().includes(query.toLowerCase()) ||
            post.data.description.toLowerCase().includes(query.toLowerCase())
        )
      : []
  );

  let searchInput = $state<HTMLInputElement>();

  function handleKeydown(event: KeyboardEvent) {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const results = Array.from(dialog.querySelectorAll<HTMLAnchorElement>('[data-search-result]'));
    if (!results.length) return;
    event.preventDefault();
    const current = results.indexOf(document.activeElement as HTMLAnchorElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const next =
      current < 0
        ? step > 0
          ? 0
          : results.length - 1
        : (current + step + results.length) % results.length;
    results[next].focus();
  }

  async function loadPosts() {
    loading = true;
    failed = false;
    try {
      const response = await fetch('/api/search.json', { signal: controller.signal });
      if (!response.ok) throw new Error('SEARCH_INDEX_HTTP_ERROR');
      const data = await response.json();
      if (
        !Array.isArray(data) ||
        !data.every(
          (post) =>
            typeof post?.id === 'string' &&
            typeof post?.data?.title === 'string' &&
            typeof post?.data?.description === 'string'
        )
      )
        throw new Error('SEARCH_INDEX_INVALID');
      posts = data;
    } catch {
      if (!controller.signal.aborted) failed = true;
    } finally {
      loading = false;
    }
  }

  onMount(() => {
    const previousFocus = document.activeElement;
    dialog.showModal();
    searchInput?.focus();

    loadPosts();

    return () => {
      controller.abort();
      dialog.close();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  });
</script>

<dialog
  bind:this={dialog}
  aria-label={messages.search}
  oncancel={() => uiState.closeSearch()}
  onkeydown={handleKeydown}
  class="fixed top-8 sm:top-24 mx-auto my-0 w-[calc(100%-2rem)] max-w-2xl p-0 bg-card text-card-foreground border border-border rounded-2xl shadow-2xl overflow-hidden backdrop:bg-black/40 backdrop:backdrop-blur-sm"
>
  <div class="flex items-center gap-3 p-4 sm:p-6 border-b border-border bg-background/50">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      class="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
    >
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
    </svg>
    <input
      bind:this={searchInput}
      bind:value={query}
      type="search"
      aria-label={messages.search}
      placeholder="Search post titles or descriptions..."
      class="flex-1 bg-transparent border-none outline-none text-base sm:text-lg text-foreground placeholder:text-muted-foreground/40 font-medium"
    />
    <button
      onclick={() => uiState.closeSearch()}
      class="sm:hidden text-xs font-bold uppercase tracking-widest text-muted-foreground"
    >
      Cancel
    </button>
  </div>

  <div class="max-h-[60vh] sm:max-h-[400px] 3xl:max-h-[600px] overflow-y-auto p-2 sm:p-4">
    {#if loading}
      <p role="status" class="p-8 text-center">{messages.loading}</p>
    {:else if failed}
      <div class="p-8 text-center">
        <p role="alert">{messages.searchError}</p>
        <button
          type="button"
          onclick={loadPosts}
          class="mt-4 rounded-md border border-border px-4 py-2 focus-visible:outline-2 focus-visible:outline-ring"
        >
          {messages.retry}
        </button>
      </div>
    {:else if query.length === 0}
      <div class="p-12 text-center">
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Start typing to search...
        </p>
      </div>
    {:else if filteredPosts.length === 0}
      <div class="p-12 text-center">
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
          No results found for "{query}"
        </p>
      </div>
    {:else}
      <div class="space-y-1">
        {#each filteredPosts as post (post.id)}
          <a
            data-search-result
            href={`/posts/${post.id}`}
            class="block p-4 sm:p-5 rounded-xl hover:bg-accent transition-all no-underline group"
            onclick={() => uiState.closeSearch()}
          >
            <h3
              class="text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors mb-1"
            >
              {post.data.title}
            </h3>
            <p class="text-xs sm:text-sm text-muted-foreground line-clamp-1 opacity-80">
              {post.data.description}
            </p>
          </a>
        {/each}
      </div>
    {/if}
  </div>

  <div
    class="hidden sm:flex items-center justify-between px-6 py-3 border-t border-border bg-secondary/30"
  >
    <div class="flex items-center gap-6">
      <div class="flex items-center gap-2">
        <kbd
          class="px-1.5 py-0.5 text-xs font-bold bg-background border border-border rounded shadow-sm"
        >
          ⏎
        </kbd>
        <span class="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          to select
        </span>
      </div>
      <div class="flex items-center gap-2">
        <kbd
          class="px-1.5 py-0.5 text-xs font-bold bg-background border border-border rounded shadow-sm"
        >
          ↑↓
        </kbd>
        <span class="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          to navigate
        </span>
      </div>
    </div>
    <div class="flex items-center gap-2">
      <kbd
        class="px-1.5 py-0.5 text-xs font-bold bg-background border border-border rounded shadow-sm"
      >
        esc
      </kbd>
      <span class="text-xs font-bold uppercase tracking-widest text-muted-foreground">
        to close
      </span>
    </div>
  </div>
</dialog>
