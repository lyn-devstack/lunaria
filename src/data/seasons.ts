import type { Element, SeasonId, Tone } from '../types'
import { ELEMENTS, ELEMENT_TONES } from './elements'

export interface Season {
  id: SeasonId
  label: string
  description: string
  /** Colores que la estación no favorece (se muestran como guía; ya no aparecen en las recomendaciones). */
  avoid?: string
}

export const SEASONS: Season[] = [
  {
    id: 'ninguna',
    label: 'Sin estación',
    description: 'Los colores originales de cada elemento.',
  },
  {
    id: 'otono-profundo',
    label: 'Otoño profundo',
    description: 'Colores cálidos, intensos y profundos: chocolate, burdeos, verde pino, teal, terracota, camel y oro viejo.',
    avoid: 'blanco puro, plateado, grises fríos, pasteles y rosas fríos',
  },
]

interface Override {
  name: string
  hex: string
}

/**
 * Cada estación reinterpreta los tonos de los elementos: la clave es el tono BASE del elemento y el valor,
 * su versión en esa estación. Lo que no aparece aquí se queda igual. Es una interpretación editable:
 * cambiar un hex o un nombre aquí cambia las recomendaciones, sin tocar el motor.
 *
 * Otoño profundo = cálido + profundo + intenso. Por eso: negro carbón (no azulado), azules petróleo,
 * marfil y crema en vez de blanco puro, taupe en vez de gris frío, bronce en vez de plateado, verdes
 * bosque/pino/oliva, teal en vez de turquesa, rojizos ladrillo/caoba/quemados y tierras cálidas.
 */
const PALETTES: Partial<Record<SeasonId, Record<string, Override>>> = {
  'otono-profundo': {
    // Agua
    negro: { name: 'negro carbón', hex: '#16110f' },
    'azul marino': { name: 'azul petróleo', hex: '#1c4650' },
    'azul oscuro': { name: 'azul tinta', hex: '#26475a' },
    // Metal
    blanco: { name: 'marfil', hex: '#efe5cf' },
    crudo: { name: 'crema', hex: '#dcc9a3' },
    gris: { name: 'taupe', hex: '#8a7968' },
    plateado: { name: 'bronce', hex: '#8f6b3a' },
    // Madera
    verde: { name: 'verde bosque', hex: '#2e6240' },
    'verde botella': { name: 'verde pino', hex: '#1a4231' },
    'verde oliva': { name: 'verde oliva', hex: '#6b7332' },
    turquesa: { name: 'teal', hex: '#1d6b69' },
    // Fuego
    rojo: { name: 'rojo ladrillo', hex: '#9c3a2b' },
    burdeos: { name: 'burdeos', hex: '#5a1a2b' },
    granate: { name: 'caoba', hex: '#69291f' },
    naranja: { name: 'naranja quemado', hex: '#bf5a20' },
    rosa: { name: 'rosa terroso', hex: '#c4857a' },
    // Tierra
    marrón: { name: 'chocolate', hex: '#46291d' },
    beige: { name: 'arena', hex: '#cbb38a' },
    camel: { name: 'camel', hex: '#b07f45' },
    mostaza: { name: 'mostaza', hex: '#b88a14' },
    terracota: { name: 'terracota', hex: '#a4492f' },
  },
}

export const seasonLabel = (season: SeasonId | undefined): string =>
  SEASONS.find((s) => s.id === (season ?? 'ninguna'))?.label ?? 'Sin estación'

/**
 * Tonos de un elemento en una estación. Conservan el orden, la afinidad y el tono base de los originales,
 * así que todas las reglas (choques, armonía, "tono más cercano") siguen valiendo.
 */
export const seasonTones = (season: SeasonId | undefined, element: Element): Tone[] => {
  const table = season ? PALETTES[season] : undefined
  const tones = ELEMENT_TONES[element]
  if (!table) return tones
  return tones.map((t) => {
    const o = table[t.name]
    return o ? { ...t, name: o.name, hex: o.hex, base: t.name } : t
  })
}

/** Todos los colores de una estación, para enseñarlos como paleta. */
export const seasonPalette = (season: SeasonId | undefined): Tone[] =>
  ELEMENTS.flatMap((el) => seasonTones(season, el))
