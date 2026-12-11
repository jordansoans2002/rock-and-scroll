<script setup lang="ts">
const { t } = useI18n()

useHead({ title: () => t('app.name') })
</script>

<template>
  <main class="mx-auto max-w-2xl p-8">
    <h1 class="text-2xl font-semibold">{{ t('app.name') }}</h1>
    <p class="mt-2 text-muted">{{ t('home.comingSoon') }}</p>
  </main>
</template>
