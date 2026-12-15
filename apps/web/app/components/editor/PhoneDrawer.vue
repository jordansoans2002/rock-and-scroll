<script setup lang="ts" generic="T extends string">
import { IN_DRAWER } from '~/lib/editor-context'

// On phones the edge panels open in a drawer over the editor, with a tab for each
// panel (docs/tech/ui.md#screen-layout). The drawers hold the same panels as the desktop.
defineProps<{
  side: 'left' | 'right'
  title: string
  tabs: { id: T; label: string }[]
}>()
const open = defineModel<boolean>('open', { required: true })
const tab = defineModel<T>('tab', { required: true })

const { t } = useI18n()
provide(IN_DRAWER, true)
</script>

<template>
  <USlideover
    v-model:open="open"
    :side="side"
    :title="title"
    :ui="{ content: 'w-[90vw] max-w-sm' }"
  >
    <template #content>
      <div class="flex h-full min-h-0 flex-col">
        <div v-if="$slots.top" class="shrink-0 border-b border-default p-2">
          <slot name="top" />
        </div>
        <div class="flex shrink-0 items-stretch border-b border-default">
          <UTabs
            v-model="tab"
            :items="tabs.map((x) => ({ label: x.label, value: x.id }))"
            :content="false"
            variant="link"
            class="min-w-0 flex-1"
            :ui="{ list: 'border-0', trigger: 'h-12 flex-1 justify-center px-1' }"
          />
          <UButton
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            class="w-12 justify-center rounded-none"
            :aria-label="t('common.close')"
            @click="open = false"
          />
        </div>
        <div class="flex min-h-0 flex-1">
          <slot />
        </div>
      </div>
    </template>
  </USlideover>
</template>
