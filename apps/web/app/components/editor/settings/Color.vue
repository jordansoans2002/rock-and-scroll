<script setup lang="ts">
// A colour swatch that opens a colour picker. With `allowNone`, it can be set to
// no colour (e.g. no text box background). `compact` (the swatch only, for the two-column table).
defineProps<{ allowNone?: boolean; label: string; compact?: boolean; disabled?: boolean }>()
const model = defineModel<string | null>({ required: true })
const { t } = useI18n()

const picker = computed({
  get: () => model.value ?? '#000000',
  set: (value: string) => (model.value = value),
})
</script>

<template>
  <UPopover>
    <UButton
      color="neutral"
      variant="outline"
      size="sm"
      :class="compact ? 'w-16 justify-center' : 'w-28'"
      :aria-label="label"
      :disabled="disabled"
      :title="compact ? (model ? model.toUpperCase() : t('common.none')) : undefined"
    >
      <span
        class="size-4 shrink-0 rounded-sm ring-1 ring-accented"
        :class="!model && 'swatch-none'"
        :style="model ? { background: model } : undefined"
      />
      <span v-if="!compact" class="truncate font-mono text-xs">{{
        model ? model.toUpperCase() : t('common.none')
      }}</span>
    </UButton>
    <template #content>
      <div class="flex flex-col gap-2 p-2">
        <UColorPicker v-model="picker" />
        <UButton
          v-if="allowNone"
          size="xs"
          color="neutral"
          variant="outline"
          block
          @click="model = null"
        >
          {{ t('common.none') }}
        </UButton>
      </div>
    </template>
  </UPopover>
</template>

<style scoped>
.swatch-none {
  background: linear-gradient(
    to top right,
    transparent calc(50% - 1px),
    var(--ui-error) 50%,
    transparent calc(50% + 1px)
  );
}
</style>
