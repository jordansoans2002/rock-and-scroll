import { presentationTitles, type Presentation } from '@wallwriting/core'

/**
 * What a presentation is called: its name, or until it's named, its first song
 * titles (docs/features/presentations.md#name). Also how "changed" times read.
 */
export function usePresentationLabel() {
  const { t, locale } = useI18n()

  function label(p: Presentation): { text: string; named: boolean } {
    const name = p.name.trim()
    if (name) return { text: name, named: true }
    const { titles, more } = presentationTitles(p)
    if (!titles.length) return { text: t('presentations.untitled'), named: false }
    const rest = more ? ` ${t('presentations.more', { n: more })}` : ''
    return { text: titles.join(', ') + rest, named: false }
  }

  /** "10:15" today, "Sat 6:40" this week, "12 Dec" before that. */
  function changedAt(ms: number): string {
    const when = new Date(ms)
    const time = new Intl.DateTimeFormat(locale.value, { hour: 'numeric', minute: '2-digit' })
    const now = new Date()
    if (when.toDateString() === now.toDateString()) return time.format(when)
    if (now.getTime() - ms < 6 * 86_400_000) {
      const day = new Intl.DateTimeFormat(locale.value, { weekday: 'short' }).format(when)
      return `${day} ${time.format(when)}`
    }
    return new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short' }).format(when)
  }

  return { label, changedAt }
}
