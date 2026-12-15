<script setup lang="ts">
// A group of settings. A collapsible group shows a one-line summary while it's
// closed, and a dot when something in it was changed; whether it's open is
// remembered while the app is open.
const props = defineProps<{
  title: string
  /** Makes the group open and close; also the key its open state is kept under. */
  id?: string
  defaultOpen?: boolean
  /** Shown beside the title while the group is closed. */
  summary?: string
  changed?: boolean
}>()
const { t } = useI18n()
const open = props.id
  ? useState(`settings-group-${props.id}`, () => props.defaultOpen ?? false)
  : ref(true)
const contentId = useId()
</script>

<template>
  <section class="border-b border-default py-2 last:border-b-0">
    <h3 v-if="id" class="text-xs font-semibold tracking-wide text-muted uppercase">
      <button
        type="button"
        class="-mx-1 flex min-h-9 w-[calc(100%+0.5rem)] pointer-coarse:min-h-11 cursor-pointer items-center gap-2 rounded-md px-1 text-left hover:bg-elevated focus-visible:outline-2 focus-visible:outline-primary"
        :aria-expanded="open"
        :aria-controls="contentId"
        @click="open = !open"
      >
        <span>{{ title }}</span>
        <span
          v-if="changed"
          class="size-1.5 shrink-0 rounded-full bg-primary"
          :title="t('settings.changed')"
        />
        <span
          class="min-w-0 flex-1 truncate text-right font-normal tracking-normal text-dimmed normal-case"
        >
          {{ open ? '' : summary }}
        </span>
        <UIcon
          name="i-lucide-chevron-down"
          class="size-4 shrink-0 transition-transform"
          :class="open && 'rotate-180'"
        />
      </button>
    </h3>
    <h3 v-else class="mb-1 text-xs font-semibold tracking-wide text-muted uppercase">
      {{ title }}
    </h3>
    <div v-show="!id || open" :id="contentId" class="pb-1">
      <slot />
    </div>
  </section>
</template>
