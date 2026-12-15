<script setup lang="ts">
import { isBlankPresentation } from '@wallwriting/core'
import { useEditorStore } from '~/stores/editor'
import { useRecentStore } from '~/stores/recent'

// On a blank presentation, a link back to the one changed in the last 12 hours,
// for a tab closed by mistake (docs/features/presentations.md#kept-on-this-device).
// It goes once something is typed.
const { t } = useI18n()
const editor = useEditorStore()
const recent = useRecentStore()
const { label, changedAt } = usePresentationLabel()

const offer = computed(() =>
  recent.continueOffer && isBlankPresentation(editor.presentation) ? recent.continueOffer : null,
)
</script>

<template>
  <div
    v-if="offer"
    role="status"
    class="flex shrink-0 items-center gap-2 border-b border-default bg-primary/5 py-1 pr-1 pl-4 text-sm"
  >
    <UIcon name="i-lucide-history" class="size-4 shrink-0 text-primary" />
    <button
      type="button"
      class="min-w-0 flex-1 cursor-pointer truncate py-2 text-left"
      @click="recent.continueRecent()"
    >
      <span class="font-medium text-primary underline-offset-2 hover:underline">
        {{ t('presentations.continue', { name: label(offer.presentation).text }) }}
      </span>
      <span class="text-muted">
        {{ t('presentations.editedAt', { time: changedAt(offer.changed) }) }}
      </span>
    </button>
    <UButton
      icon="i-lucide-x"
      color="neutral"
      variant="ghost"
      size="sm"
      :aria-label="t('common.close')"
      @click="recent.dismissContinue()"
    />
  </div>
</template>
