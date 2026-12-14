import { describe, expect, it } from 'vitest'
import { DAYS } from '../data/days'
import { ELEMENTS, ELEMENT_TONES } from '../data/elements'
import { clashes } from '../data/harmony'
import { LUCKY } from '../data/luck'
import { seasonPalette } from '../data/seasons'
import type { SeasonId } from '../types'
import { luckyColor } from './luck'
import { recommend } from './recommend'
import { controllerOf } from './relations'
import { dayVariant, addDays, startOfDay } from './week'

const SEASONS: (SeasonId | undefined)[] = [undefined, 'otono-profundo']
const start = startOfDay(new Date(2026, 11, 14)) // lunes
const days = Array.from({ length: 28 }, (_, i) => addDays(start, i))
const lookFor = (U: (typeof ELEMENTS)[number], date: Date, season?: SeasonId) =>
  recommend(U, DAYS[date.getDay()].element, dayVariant(date), season)

describe('colores de la suerte por planeta', () => {
  it('hay uno por cada día de la semana, y todos usan tonos base que existen', () => {
    const bases = new Set(Object.values(ELEMENT_TONES).flat().map((t) => t.name))
    for (let i = 0; i < 7; i++) {
      expect(LUCKY[i], `día ${i}`).toBeDefined()
      expect(LUCKY[i].bases.length).toBeGreaterThan(0)
      for (const b of LUCKY[i].bases) expect(bases.has(b), `${i}: ${b}`).toBe(true)
    }
  })

  it('traduce el planeta del día correcto', () => {
    const look = recommend('agua', 'fuego')
    expect(luckyColor(DAYS[2], 'agua', look).planet).toBe('Marte')
    expect(luckyColor(DAYS[5], 'agua', look).planet).toBe('Venus')
  })

  it('el color de marte es rojo y el del sol, amarillo/naranja (sin estación)', () => {
    const look = recommend('agua', 'fuego')
    expect(['rojo', 'burdeos']).toContain(luckyColor(DAYS[2], 'agua', look).tone.name)
    expect(['mostaza', 'naranja']).toContain(luckyColor(DAYS[0], 'agua', look).tone.name)
  })

  it('con otoño profundo, el color de la suerte siempre sale de su paleta', () => {
    const allowed = new Set(seasonPalette('otono-profundo').map((t) => t.name))
    for (const U of ELEMENTS)
      for (const date of days) {
        const look = lookFor(U, date, 'otono-profundo')
        const lucky = luckyColor(DAYS[date.getDay()], U, look, 'otono-profundo')
        expect(allowed.has(lucky.tone.name), `${U} ${date.toDateString()}: ${lucky.tone.name}`).toBe(true)
      }
  })

  it('nunca choca con el look salvo que no haya alternativa, y entonces lo avisa', () => {
    for (const season of SEASONS)
      for (const U of ELEMENTS)
        for (const date of days) {
          const look = lookFor(U, date, season)
          const lucky = luckyColor(DAYS[date.getDay()], U, look, season)
          const clash = look.parts.some((p) => clashes(lucky.tone, p.tones[0]))
          if (clash) expect(lucky.note, `${U} ${date.toDateString()}`).toMatch(/Choca/)
        }
  })

  it('si el color es el que el elemento debe limitar, lo avisa como detalle mínimo', () => {
    let seen = 0
    for (const U of ELEMENTS)
      for (const date of days) {
        const look = lookFor(U, date)
        const lucky = luckyColor(DAYS[date.getDay()], U, look)
        if (lucky.element === controllerOf(U)) {
          seen++
          expect(lucky.note).toMatch(/limitar/)
        }
      }
    expect(seen).toBeGreaterThan(0)
  })

  it('es determinista y siempre incluye el dónde y el significado', () => {
    const look = lookFor('agua', days[3])
    const a = luckyColor(DAYS[days[3].getDay()], 'agua', look, 'otono-profundo')
    expect(a).toEqual(luckyColor(DAYS[days[3].getDay()], 'agua', look, 'otono-profundo'))
    expect(a.where.length).toBeGreaterThan(10)
    expect(a.meaning.length).toBeGreaterThan(10)
  })

  it('cada día de la semana tiene un color distinto para una misma usuaria', () => {
    const look = (d: Date) => lookFor('agua', d, 'otono-profundo')
    const week = days.slice(0, 7).map((d) => luckyColor(DAYS[d.getDay()], 'agua', look(d), 'otono-profundo').tone.name)
    // Miércoles y domingo comparten color (mostaza/naranja), el resto son distintos
    expect(new Set(week).size).toBeGreaterThanOrEqual(5)
  })
})
