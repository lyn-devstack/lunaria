import { describe, expect, it } from 'vitest'
import { DAYS } from '../data/days'
import { ELEMENTS, ELEMENT_TONES } from '../data/elements'
import { clashes } from '../data/harmony'
import { LUCKY } from '../data/luck'
import { seasonPalette } from '../data/seasons'
import type { SeasonId } from '../types'
import { dayLook } from './luck'
import { addDays, dayVariant, startOfDay } from './week'

const SEASONS: (SeasonId | undefined)[] = [undefined, 'otono-profundo']
const start = startOfDay(new Date(2026, 11, 14)) // lunes
const days = Array.from({ length: 28 }, (_, i) => addDays(start, i))

const variantOf = (date: Date) => dayVariant(date)
const luckyColor = (day: (typeof DAYS)[number], U: (typeof ELEMENTS)[number], season?: SeasonId, date = start) =>
  dayLook(day, U, variantOf(date), season).luck
const dayLookFor = (U: (typeof ELEMENTS)[number], date: Date, season?: SeasonId) =>
  dayLook(DAYS[date.getDay()], U, variantOf(date), season)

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
    expect(luckyColor(DAYS[2], 'agua').planet).toBe('Marte')
    expect(luckyColor(DAYS[5], 'agua').planet).toBe('Venus')
  })

  it('Marte da rojo y el Sol amarillo/naranja (sin estación)', () => {
    expect(['rojo', 'burdeos']).toContain(luckyColor(DAYS[2], 'agua').tone.name)
    expect(['mostaza', 'naranja']).toContain(luckyColor(DAYS[0], 'agua').tone.name)
  })

  it('prefiere el color que NO pertenece al elemento que controla a la usuaria', () => {
    // Agua está controlada por Tierra: el miércoles (mostaza = Tierra, o naranja = Fuego) elige naranja.
    const l = luckyColor(DAYS[3], 'agua')
    expect(l.tone.name).toBe('naranja')
    expect(l.element).toBe('fuego')
  })

  it('con otoño profundo, el color de la suerte sale de su paleta', () => {
    const allowed = new Set(seasonPalette('otono-profundo').map((t) => t.name))
    for (const U of ELEMENTS)
      for (const date of days)
        expect(allowed.has(luckyColor(DAYS[date.getDay()], U, 'otono-profundo').tone.name)).toBe(true)
  })

  it('es determinista y trae el significado', () => {
    const a = luckyColor(DAYS[4], 'agua', 'otono-profundo')
    expect(a).toEqual(luckyColor(DAYS[4], 'agua', 'otono-profundo'))
    expect(a.meaning.length).toBeGreaterThan(10)
  })
})

describe('el color del día manda y se equilibra con tu elemento', () => {
  it('el color del día aparece en el look, en la parte de su elemento', () => {
    for (const season of SEASONS)
      for (const U of ELEMENTS)
        for (const date of days) {
          const { luck, look } = dayLookFor(U, date, season)
          const part = look.parts.find((p) => p.element === luck.element)!
          expect(part, `${U} ${date.toDateString()}`).toBeDefined()
          expect(part.tones[0].name).toBe(luck.tone.name)
        }
  })

  it('las proporciones siguen las reglas del feng shui entre tu elemento y el del color del día', () => {
    const { look } = dayLookFor('agua', new Date(2026, 11, 15)) // martes: rojo (Fuego); Agua controla Fuego
    expect(look.relation).toBe('choque-U')
    expect(look.parts.map((p) => p.pct)).toEqual([60, 25, 15])
    expect(look.parts[2].element).toBe('fuego')
  })

  it('nunca choca ningún par de tonos del look (incluido el color del día)', () => {
    for (const season of SEASONS)
      for (const U of ELEMENTS)
        for (const date of days) {
          const { look } = dayLookFor(U, date, season)
          for (let i = 0; i < look.parts.length; i++)
            for (let j = i + 1; j < look.parts.length; j++)
              expect(
                clashes(look.parts[i].tones[0], look.parts[j].tones[0]),
                `${U} ${date.toDateString()}: ${look.parts[i].tones[0].name}+${look.parts[j].tones[0].name}`,
              ).toBe(false)
        }
  })

  it('cada día de la semana tiene un color distinto para una misma usuaria (salvo coincidencias de planeta)', () => {
    const week = days.slice(0, 7).map((d) => luckyColor(DAYS[d.getDay()], 'agua', 'otono-profundo').tone.name)
    expect(new Set(week).size).toBeGreaterThanOrEqual(5)
  })
})
