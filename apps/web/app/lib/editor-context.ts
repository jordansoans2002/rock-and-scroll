import type { InjectionKey } from 'vue'

/** Provided by the phone drawers: panels inside them leave out their own title, as the tab shows it. */
export const IN_DRAWER: InjectionKey<boolean> = Symbol('in-drawer')
