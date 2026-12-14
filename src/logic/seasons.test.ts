import { describe, expect, it } from 'vitest'
import { ELEMENTS, ELEMENT_TONES } from '../data/elements'
import { clashes, harmonyStyle } from '../data/harmony'
import { DEFAULT_SEASON, SEASONS, seasonPalette, seasonTones } from '../data/seasons'
import { parseProfile } from '../storage/profile'
import { recommend } from './recommend'
import { dayVariant, weekOf } from './week'

const S = 'otono-profundo' as const
const pairs = ELEMENTS.flatMap((U) => ELEMENTS.map((D) => [U, D] as const))
const variants = Array.from({ length: 24 }, (_, v) => v)
const cases = pairs.flatMap(([U, D]) => variants.map((v) => [U, D, v] as const))

// Colores que el otoño profundo NO favorece: no deben aparecer nunca en sus recomendaciones.
const NOT_DEEP_AUTUMN = ['blanco', 'plateado', 'gris', 'azul marino', 'azul oscuro', 'turquesa', 'rosa', 'negro', 'verde', 'verde botella', 'rojo', 'granate', 'crudo', 'beige', 'marrón']

describe('paleta de la estación', () => {
  it('sin estación (o undefined) devuelve los colores originales', () => {
    for (const el of ELEMENTS) {
      expect(seasonTones(undefined, el)).toEqual(ELEMENT_TONES[el])
      expect(seasonTones('ninguna', el)).toEqual(ELEMENT_TONES[el])
    }
  })

  it('otoño profundo reinterpreta TODOS los tonos de cada elemento, en el mismo orden y con su base', () => {
    for (const el of ELEMENTS) {
      const base = ELEMENT_TONES[el]
      const deep = seasonTones(S, el)
      expect(deep).toHaveLength(base.length)
      deep.forEach((t, i) => {
        expect(t.base, `${el}/${base[i].name}`).toBe(base[i].name)
        expect(t.affinity).toEqual(base[i].affinity)
        expect(t.hex).toMatch(/^#[0-9a-f]{6}$/i)
        expect(t.name).not.toBe('')
      })
    }
  })

  it('los nombres de la paleta no se repiten', () => {
    const names = seasonPalette(S).map((t) => t.name)
    expect(new Set(names).size).toBe(names.length)
  })

  it('es cálida y profunda: ningún tono es de luminosidad muy alta salvo marfil y crema', () => {
    const lum = (hex: string) => {
      const n = parseInt(hex.slice(1), 16)
      return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)
    }
    for (const t of seasonPalette(S))
      if (!['marfil', 'crema'].includes(t.name)) expect(lum(t.hex), t.name).toBeLessThan(190)
  })

  it('la estación está en la lista de estaciones', () => {
    expect(SEASONS.map((s) => s.id)).toContain(S)
  })
})

describe('recomendaciones con estación', () => {
  it('mantienen los mismos elementos, % y roles que sin estación', () => {
    for (const [U, D, v] of cases) {
      const shape = (s?: typeof S) => recommend(U, D, v, s).parts.map((p) => [p.element, p.pct, p.role])
      expect(shape(S), `${U}/${D}/v${v}`).toEqual(shape(undefined))
    }
  })

  it('solo usan colores de la paleta de la estación (nunca los que no la favorecen)', () => {
    const allowed = new Set(seasonPalette(S).map((t) => t.name))
    for (const [U, D, v] of cases) {
      const look = recommend(U, D, v, S)
      for (const set of [look])
        for (const part of set.parts)
          for (const t of part.tones) {
            expect(allowed.has(t.name), `${U}/${D}/v${v}: ${t.name}`).toBe(true)
            expect(NOT_DEEP_AUTUMN.includes(t.name), `${t.name} no es de otoño profundo`).toBe(false)
          }
    }
  })

  it('sin choques: nada de verde con rojizos (salvo oliva con burdeos), también con los tonos de la estación', () => {
    const greens = ['verde bosque', 'verde pino']
    const reds = ['burdeos', 'caoba', 'rojo ladrillo', 'naranja quemado', 'coral']
    for (const [U, D, v] of cases) {
      const look = recommend(U, D, v, S)
      for (const set of [look]) {
        const names = set.parts.flatMap((p) => p.tones.map((t) => t.name))
        expect(
          greens.some((g) => names.includes(g)) && reds.some((r) => names.includes(r)),
          `${U}/${D}/v${v}: ${names.join(', ')}`,
        ).toBe(false)
        // y ningún par de tonos mostrados de partes distintas choca
        for (let i = 0; i < set.parts.length; i++)
          for (let j = i + 1; j < set.parts.length; j++)
            for (const a of set.parts[i].tones)
              for (const b of set.parts[j].tones) expect(clashes(a, b), `${a.name}+${b.name}`).toBe(false)
      }
    }
  })

  it('verde oliva con burdeos sigue siendo posible', () => {
    const found = cases.some(([U, D, v]) => {
      const names = recommend(U, D, v, S).parts.flatMap((p) => p.tones.map((t) => t.name))
      return names.includes('verde oliva') && names.includes('burdeos')
    })
    expect(found).toBe(true)
  })

  // Tope del 92%: con tu regla (verde + rojizos = Navidad) casi todos los verdes quedan prohibidos cuando
  // el look lleva rojizos, y el teal pasa a ser el verde seguro para Tierra y Fuego.
  it('ningún tono domina del todo (máximo 92% de las veces por elemento)', () => {
    for (const U of ELEMENTS) {
      const counts: Record<string, Record<string, number>> = {}
      for (let v = 0; v < 112; v++) {
        for (const p of recommend(U, ELEMENTS[v % 5], v, S).parts) {
          counts[p.element] ??= {}
          counts[p.element][p.tones[0].name] = (counts[p.element][p.tones[0].name] || 0) + 1
        }
      }
      for (const [el, c] of Object.entries(counts)) {
        const total = Object.values(c).reduce((a, b) => a + b, 0)
        if (total < 20) continue
        expect(Math.max(...Object.values(c)) / total, `${U}: ${el}`).toBeLessThanOrEqual(0.92)
      }
    }
  })

  it('cada día de la semana usa la estación', () => {
    const allowed = new Set(seasonPalette(S).map((t) => t.name))
    for (const entry of weekOf(new Date(2026, 11, 14), 'agua', S))
      for (const p of entry.look.parts) expect(allowed.has(p.tones[0].name)).toBe(true)
  })

  it('negro cálido + marfil son neutros, no monocromático (el casi negro no tiene matiz)', () => {
    const tone = (name: string) => seasonPalette(S).find((t) => t.name === name)!
    expect(harmonyStyle([tone('negro cálido'), tone('marfil')]).kind).toBe('neutros')
    expect(harmonyStyle([tone('crema'), tone('marfil')]).kind).toBe('monocromatico')
  })

  it('es determinista', () => {
    const d = new Date(2026, 11, 15)
    expect(recommend('agua', 'fuego', dayVariant(d), S)).toEqual(recommend('agua', 'fuego', dayVariant(d), S))
  })
})

describe('perfil con estación', () => {
  const base = { version: 2, onboarded: true, element: 'agua', jewelry: [] }

  it('conserva la estación guardada', () => {
    expect(parseProfile({ ...base, season: S })!.season).toBe(S)
  })
  it('una estación inválida o ausente usa la estación por defecto (otoño profundo)', () => {
    expect(parseProfile({ ...base, season: 'primavera-loca' })!.season).toBe(DEFAULT_SEASON)
    expect(parseProfile(base)!.season).toBe(DEFAULT_SEASON)
    expect(DEFAULT_SEASON).toBe('otono-profundo')
  })
  it('si eligió "sin estación", se respeta', () => {
    expect(parseProfile({ ...base, season: 'ninguna' })!.season).toBe('ninguna')
  })
})
