import type { DayInfo } from '../data/days'
import { ELEMENTS, ELEMENT_NAME } from '../data/elements'
import { clashes } from '../data/harmony'
import { LUCKY, LUCKY_WHERE } from '../data/luck'
import { seasonTones } from '../data/seasons'
import type { Element, Look, SeasonId, Tone } from '../types'
import { controllerOf } from './relations'

export interface LuckyColor {
  tone: Tone
  element: Element
  planet: string
  meaning: string
  where: string
  /** Aviso opcional: choca, ya está en el look o es el color que el elemento debe limitar. */
  note?: string
}

const findTone = (base: string, season?: SeasonId): { tone: Tone; element: Element } => {
  for (const element of ELEMENTS) {
    const tone = seasonTones(season, element).find((t) => (t.base ?? t.name) === base)
    if (tone) return { tone, element }
  }
  throw new Error(`Tono base desconocido: ${base}`)
}

/**
 * Color de la suerte del día: el del planeta, traducido a la estación. Se prefiere el que no choque con
 * el look ni sea el color que el elemento de la usuaria debe limitar. Va como detalle, sin tocar los %.
 */
export const luckyColor = (day: DayInfo, user: Element, look: Look, season?: SeasonId): LuckyColor => {
  const info = LUCKY[day.index]
  const controller = controllerOf(user)
  const options = info.bases.map((b) => findTone(b, season))
  const lookTones = look.parts.map((p) => p.tones[0])
  const clashesLook = (t: Tone) => lookTones.some((l) => clashes(t, l))

  const pick =
    options.find((o) => !clashesLook(o.tone) && o.element !== controller) ??
    options.find((o) => !clashesLook(o.tone)) ??
    options[0]

  const notes: string[] = []
  if (pick.element === controller) {
    notes.push(`Es el color que tu ${ELEMENT_NAME[user]} debe limitar: llévalo solo como un detalle mínimo.`)
  }
  if (clashesLook(pick.tone)) {
    notes.push('Choca un poco con tu look de hoy: déjalo para las uñas o los labios.')
  } else if (lookTones.some((t) => (t.base ?? t.name) === (pick.tone.base ?? pick.tone.name))) {
    notes.push('Ya está en tu look: hoy es un buen día para lucirlo.')
  }

  return {
    tone: pick.tone,
    element: pick.element,
    planet: day.planet,
    meaning: info.meaning,
    where: LUCKY_WHERE,
    note: notes.length ? notes.join(' ') : undefined,
  }
}
