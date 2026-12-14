import { ELEMENTS } from '../data/elements'
import { clashes, harmony, hueDistance, isNeutral, toHsl } from '../data/harmony'
import { seasonTones } from '../data/seasons'
import type { Element, LookPart, SeasonId, Tone } from '../types'
import { controllerOf } from './relations'

const MAX_ALTERNATIVES = 4
/** Hasta cuántos grados en la rueda cromática se considera "de la misma familia". */
const FAMILY_HUE = 40
/** Y cuánta diferencia de luminosidad (0 – 1) se tolera entre un color y su alternativa de otro elemento. */
const FAMILY_LIGHTNESS = 0.25

const allTones = (season?: SeasonId): { tone: Tone; element: Element }[] =>
  ELEMENTS.flatMap((element) => seasonTones(season, element).map((tone) => ({ tone, element })))

const isChromatic = (t: Tone): boolean => {
  const c = toHsl(t)
  return c.s > 0.15 && c.l > 0.15 && c.l < 0.9
}

/**
 * Alternativas a un color del look, para quien no quiere ese: tonos de su misma energía (mismo elemento)
 * y tonos vecinos en la rueda cromática (misma familia), que combinan con lo mismo que él.
 * Nunca se sugiere un color que choque con el resto del look ni uno del elemento que controla a la usuaria
 * (salvo que la propia parte ya sea de ese elemento).
 */
export const alternativesFor = (
  part: Pick<LookPart, 'element'> & { tone: Tone },
  others: Tone[],
  user: Element,
  season?: SeasonId,
): Tone[] => {
  const controller = controllerOf(user)
  const chosen = part.tone
  const hc = toHsl(chosen)
  const chromatic = isChromatic(chosen)

  return allTones(season)
    .filter(({ tone, element }) => {
      if (tone.name === chosen.name) return false
      if (others.some((o) => o.name === tone.name || clashes(tone, o))) return false
      if (element === controller && element !== part.element) return false
      if (element === part.element) return true
      // De otro elemento: solo si es de la misma familia de color Y de luminosidad parecida
      // (un marfil no se sustituye por un naranja oscuro aunque tengan un matiz cercano).
      const h = toHsl(tone)
      return chromatic && isChromatic(tone) && hueDistance(hc, h) <= FAMILY_HUE && Math.abs(hc.l - h.l) <= FAMILY_LIGHTNESS
    })
    .map(({ tone, element }) => {
      const h = toHsl(tone)
      const hue = chromatic && isChromatic(tone) ? hueDistance(hc, h) : 60
      // Más cerca = antes: primero por matiz, luego por luminosidad; el mismo elemento desempata.
      return { tone, distance: hue + Math.abs(hc.l - h.l) * 40 - (element === part.element ? 5 : 0) }
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, MAX_ALTERNATIVES)
    .map((x) => x.tone)
}

/** Elementos cuyos colores se consideran "sobrios" (azules, negros, grises, cremas). */
const SOBER: Element[] = ['agua', 'metal']

/** ¿Es un look sobrio? Todo son colores de Agua y Metal, así que no hay ningún color con carácter. */
export const isSoberLook = (parts: Pick<LookPart, 'element'>[]): boolean =>
  parts.every((p) => SOBER.includes(p.element))

/**
 * Toques de color para animar un look sobrio: tonos con carácter de elementos que no controlan a la usuaria,
 * que no chocan con el look y que mejor combinan con él (teoría del color), con matices bien repartidos.
 */
export const popColors = (looks: Tone[], user: Element, season?: SeasonId, count = 4): Tone[] => {
  const controller = controllerOf(user)
  const candidates = allTones(season)
    .filter(({ tone, element }) => element !== controller && !SOBER.includes(element) && !isNeutral(tone))
    .filter(({ tone }) => !looks.some((l) => clashes(tone, l)))
    .map(({ tone }) => ({ tone, score: looks.reduce((s, l) => s + harmony(tone, l), 0) }))
    .sort((a, b) => b.score - a.score || a.tone.name.localeCompare(b.tone.name))

  const picked: Tone[] = []
  for (const { tone } of candidates) {
    if (picked.length >= count) break
    // Matices distintos entre sí (no cuatro verdes casi iguales).
    if (picked.every((p) => hueDistance(toHsl(p), toHsl(tone)) >= 25)) picked.push(tone)
  }
  return picked
}
