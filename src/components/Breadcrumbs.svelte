<script lang="ts">
  import { getMessages } from '@/lib/i18n';
  interface Props {
    lang?: string;
    items: { name: string; href: string }[];
  }

  let { items, lang = 'en' }: Props = $props();
  const messages = $derived(getMessages(lang));
</script>

<nav
  class="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs font-bold uppercase tracking-widest text-muted-foreground mb-8 sm:mb-12"
  aria-label={messages.breadcrumb}
>
  <a href="/" class="hover:text-primary transition-colors flex items-center shrink-0">
    {messages.home}
  </a>

  {#each items as item (item.name)}
    <span class="text-border shrink-0">/</span>
    <a
      href={item.href}
      class="hover:text-primary transition-colors {item.href === '#'
        ? 'pointer-events-none'
        : ''} truncate max-w-[150px] sm:max-w-none"
    >
      {item.name}
    </a>
  {/each}
</nav>
