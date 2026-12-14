<script setup lang="ts">
import { useEditorStore } from '~/stores/editor'
import { usePresetsStore } from '~/stores/presets'

// Save as new preset: the chosen preset with this presentation's changes, under a new name.
const open = defineModel<boolean>('open', { required: true })
const { t } = useI18n()
const toast = useToast()
const editor = useEditorStore()
const presets = usePresetsStore()

const name = ref('')
const problem = ref<string | undefined>()

watch(open, (isOpen) => {
  if (!isOpen) return
  name.value = editor.preset ? t('presets.copyName', { name: editor.preset.name }) : ''
  problem.value = undefined
})

async function save() {
  const found = presets.nameProblem(name.value)
  if (found) {
    problem.value = t(`presets.problem.${found}`)
    return
  }
  await editor.saveAsNewPreset(name.value)
  toast.add({ title: t('presets.saved', { name: name.value.trim() }), icon: 'i-lucide-save' })
  open.value = false
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="t('presets.saveAsNewTitle')"
    :description="t('presets.saveAsNewHint')"
  >
    <template #body>
      <form id="save-preset" @submit.prevent="save">
        <UFormField :label="t('presets.name')" :error="problem">
          <UInput v-model="name" class="w-full" autofocus :aria-label="t('presets.name')" />
        </UFormField>
      </form>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          color="neutral"
          variant="outline"
          :label="t('common.cancel')"
          @click="open = false"
        />
        <UButton type="submit" form="save-preset" :label="t('presets.save')" />
      </div>
    </template>
  </UModal>
</template>
