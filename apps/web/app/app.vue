<template>
  <!-- Toasts at the bottom centre, just below the lyrics boxes, where they
       cover nothing being worked on (decided 2026-12-13). -->
  <UApp :toaster="{ position: 'bottom-center' }">
    <NuxtPage />
  </UApp>
</template>
