import { describe, expect, it } from 'vitest'
import { DAYS } from '../data/days'
import { ELEMENTS } from '../data/elements'
import { clashes, hueDistance, isNeutral, toHsl } from '../data/harmony'
import { seasonPalette } from '../data/seasons'
import type { Element, SeasonId } from '../types'
import { isSoberLook } from './alternatives'
import { dayLook } from './luck'
import { recommend } from './recommend'
import { controllerOf } from './relations'
import { addDays, dayVariant, startOfDay } from './week'

const SEASONS: (SeasonId | undefined)[] = [undefined, 'otono-profundo']
const start = startOfDay(new Date(2026, 11, 14))
const days = Array.from({ length: 28 }, (_, i) => addDays(start, i))

const dayLookFor = (U: Element, date: Date, season?: SeasonId) =>
  dayLook(DAYS[date.getDay()], U, dayVariant(date), season).look
const all = SEASONS.flatMap((season) =>
  ELEMENTS.flatMap((U) => days.map((date) => ({ season, U, date, look: dayLookFor(U, date, season) }))),
)

describe('alternativas a cada color del look', () => {
  it('hay alternativas para casi todos los colores, y nunca más de 4', () => {
    let withAlts = 0
    let total = 0
    for (const { look } of all)
      for (const p of look.parts) {
        total++
        expect(p.alternatives.length).toBeLessThanOrEqual(4)
        if (p.alternatives.length > 0) withAlts++
      }
    expect(withAlts / total).toBeGreaterThan(0.9)
  })

  it('no repiten el color elegido ni ninguno del resto del look, y no chocan con él', () => {
    for (const { U, date, look } of all)
      for (const [i, p] of look.parts.entries()) {
        const others = look.parts.filter((_, j) => j !== i).map((q) => q.tones[0])
        for (const alt of p.alternatives) {
          const ctx = `${U} ${date.toDateString()}: ${p.tones[0].name} → ${alt.name}`
          expect(alt.name, ctx).not.toBe(p.tones[0].name)
          expect(others.map((o) => o.name), ctx).not.toContain(alt.name)
          for (const o of others) expect(clashes(alt, o), `${ctx} vs ${o.name}`).toBe(false)
        }
      }
  })

  it('nunca proponen el color del elemento que controla a la usuaria (salvo que la parte ya sea de ese elemento)', () => {
    const toneElement = (season: SeasonId | undefined, name: string) =>
      ELEMENTS.find((el) => seasonPaletteFor(season, el).includes(name))!
    for (const { season, U, look } of all)
      for (const p of look.parts)
        for (const alt of p.alternatives) {
          const el = toneElement(season, alt.name)
          if (p.element !== controllerOf(U)) expect(el, `${U}: ${alt.name}`).not.toBe(controllerOf(U))
        }
  })

  it('las de otro elemento son de la misma familia de color (matiz cercano)', () => {
    const elementOf = (season: SeasonId | undefined, name: string) =>
      ELEMENTS.find((el) => seasonPaletteFor(season, el).includes(name))!
    for (const { season, look } of all)
      for (const p of look.parts) {
        const hc = toHsl(p.tones[0])
        for (const alt of p.alternatives) {
          if (elementOf(season, alt.name) === p.element) continue
          expect(hueDistance(hc, toHsl(alt)), `${p.tones[0].name} → ${alt.name}`).toBeLessThanOrEqual(40)
          expect(Math.abs(hc.l - toHsl(alt).l), `luminosidad ${p.tones[0].name} → ${alt.name}`).toBeLessThanOrEqual(0.25)
        }
      }
  })

  it('un rojo del día ofrece sus vecinos en la rueda (coral, naranja…) y no solo su elemento', () => {
    const look = recommend('agua', 'fuego', 0, 'otono-profundo')
    const fuego = look.parts.find((p) => p.element === 'fuego')!
    expect(fuego.alternatives.length).toBeGreaterThanOrEqual(2)
  })
})

describe('toques de color en días sobrios', () => {
  it('solo aparecen cuando el look es todo Agua y Metal', () => {
    for (const { look } of all) {
      const sober = look.parts.every((p) => p.element === 'agua' || p.element === 'metal')
      expect(isSoberLook(look.parts)).toBe(sober)
      expect(look.pops.length > 0, 'pops solo en sobrios').toBe(sober)
    }
  })

  it('son colores con carácter, sin choques con el look, ni del elemento que controla a la usuaria', () => {
    for (const { season, U, date, look } of all) {
      for (const t of look.pops) {
        const ctx = `${U} ${date.toDateString()}: ${t.name}`
        expect(isNeutral(t), ctx).toBe(false)
        expect(look.parts.some((p) => clashes(t, p.tones[0])), ctx).toBe(false)
        const el = ELEMENTS.find((e) => seasonPaletteFor(season, e).includes(t.name))!
        expect(el, ctx).not.toBe(controllerOf(U))
        expect(['agua', 'metal'], ctx).not.toContain(el)
      }
    }
  })

  it('con otoño profundo salen de su paleta y con matices distintos entre sí', () => {
    const allowed = new Set(seasonPalette('otono-profundo').map((t) => t.name))
    for (const { season, look } of all) {
      if (season !== 'otono-profundo') continue
      for (const t of look.pops) expect(allowed.has(t.name)).toBe(true)
      for (let i = 0; i < look.pops.length; i++)
        for (let j = i + 1; j < look.pops.length; j++)
          expect(hueDistance(toHsl(look.pops[i]), toHsl(look.pops[j]))).toBeGreaterThanOrEqual(25)
    }
  })

  it('el jueves y el sábado de una usuaria de Agua siguen sobrios, pero con ideas de color', () => {
    // 17/12/2026 jueves (Júpiter, azul = Agua) y 19/12/2026 sábado (Saturno, negro = Agua)
    for (const date of [new Date(2026, 11, 17), new Date(2026, 11, 19)]) {
      const look = dayLookFor('agua', date, 'otono-profundo')
      expect(look.parts.every((p) => p.element === 'agua' || p.element === 'metal')).toBe(true)
      expect(look.pops.length).toBeGreaterThanOrEqual(2)
    }
  })
})

function seasonPaletteFor(season: SeasonId | undefined, el: Element): string[] {
  return seasonPalette(season)
    .filter((t) => ELEMENT_OF[el](t.name, season))
    .map((t) => t.name)
}

// Los tonos de un elemento, para comprobar a qué elemento pertenece un tono por su nombre.
import { seasonTones } from '../data/seasons'
const ELEMENT_OF: Record<Element, (name: string, season: SeasonId | undefined) => boolean> = Object.fromEntries(
  ELEMENTS.map((el) => [el, (name: string, season: SeasonId | undefined) => seasonTones(season, el).some((t) => t.name === name)]),
) as Record<Element, (name: string, season: SeasonId | undefined) => boolean>
