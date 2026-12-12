// The look, decided in the look review on 2026-12-13 (docs/tech/ui.md#look).
export default defineAppConfig({
  ui: {
    // Violet marks selection and the cursor. Red is kept for what's live on
    // screen and for delete, amber for warnings, green for success, so the main
    // colour must not be close to any of them.
    colors: {
      primary: 'violet',
      neutral: 'zinc',
    },

    // Disabled controls at 50% (Nuxt UI uses 75%, which still looks clickable).
    button: { slots: { base: 'disabled:opacity-50 aria-disabled:opacity-50' } },
    input: { slots: { base: 'disabled:opacity-50' } },
    inputNumber: { slots: { base: 'disabled:opacity-50' } },
    textarea: { slots: { base: 'disabled:opacity-50' } },
    select: { slots: { base: 'disabled:opacity-50', item: 'data-disabled:opacity-50' } },
    dropdownMenu: { slots: { item: 'data-disabled:opacity-50' } },
    checkbox: { variants: { disabled: { true: { root: 'opacity-50' } } } },
    switch: { variants: { disabled: { true: { root: 'opacity-50' } } } },
  },
})
