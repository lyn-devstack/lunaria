import type { DayInfo } from '../data/days'
import { ELEMENTS } from '../data/elements'
import { clashes } from '../data/harmony'
import { LUCKY } from '../data/luck'
import { seasonTones } from '../data/seasons'
import type { Element, Look, SeasonId, Tone } from '../types'
import { recommend } from './recommend'
import { controllerOf } from './relations'

/** El color del día: el color de la suerte del planeta, traducido a la estación de la usuaria. */
export interface LuckyColor {
  tone: Tone
  /** Elemento al que pertenece ese color: es la "energía del día" que se equilibra con la usuaria. */
  element: Element
  planet: string
  meaning: string
}

const findTone = (base: string, season?: SeasonId): { tone: Tone; element: Element } => {
  for (const element of ELEMENTS) {
    const tone = seasonTones(season, element).find((t) => (t.base ?? t.name) === base)
    if (tone) return { tone, element }
  }
  throw new Error(`Tono base desconocido: ${base}`)
}

/** ¿Algún par de colores del look choca? (p. ej. verde + rojo) */
const hasClash = (look: Look): boolean => {
  const tops = look.parts.map((p) => p.tones[0])
  return tops.some((a, i) => tops.slice(i + 1).some((b) => clashes(a, b)))
}

/**
 * El día completo: el color de la suerte del planeta (la estrella) y el look que lo equilibra con la
 * usuaria según los ciclos del feng shui. Entre los colores del planeta se prueban primero los que no son
 * del elemento que controla a la usuaria, y se elige el primero que da un look SIN choques.
 */
export const dayLook = (
  day: DayInfo,
  user: Element,
  variant: number,
  season?: SeasonId,
): { luck: LuckyColor; look: Look } => {
  const info = LUCKY[day.index]
  const controller = controllerOf(user)
  const options = info.bases.map((b) => findTone(b, season))
  const ordered = [...options.filter((o) => o.element !== controller), ...options.filter((o) => o.element === controller)]

  let fallback: { luck: LuckyColor; look: Look } | undefined
  for (const o of ordered) {
    const luck: LuckyColor = { tone: o.tone, element: o.element, planet: day.planet, meaning: info.meaning }
    const result = { luck, look: recommend(user, o.element, variant, season, o.tone) }
    if (!hasClash(result.look)) return result
    fallback ??= result
  }
  return fallback!
}
