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
    description: 'Colores cálidos, intensos y profundos: chocolate, burdeos, verde pino, teal, terracota, camel y bronce.',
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
 * Otoño profundo = cálido + profundo + intenso. Por eso: negro cálido (no azulado), azul noche y petróleo,
 * marfil y crema en vez de blanco puro, taupe en vez de gris frío, bronce en vez de plateado, verdes
 * bosque/pino/oliva, teal en vez de turquesa, rojizos ladrillo/caoba/quemados, coral en vez de rosa
 * y tierras cálidas. Contrastado con cuatro paletas de referencia de la usuaria (incl. Colorbook "Dark | Deep Autumn").
 */
const PALETTES: Partial<Record<SeasonId, Record<string, Override>>> = {
  'otono-profundo': {
    // Agua (negro cálido, navy profundo y petrol blue de la paleta)
    negro: { name: 'negro cálido', hex: '#1a1715' },
    'azul marino': { name: 'azul noche', hex: '#122c4f' },
    'azul oscuro': { name: 'azul petróleo', hex: '#134b63' },
    // Metal (ivory, cream/oatmeal, taupe y bronze)
    blanco: { name: 'marfil', hex: '#f1e9d6' },
    crudo: { name: 'crema', hex: '#dccaa6' },
    gris: { name: 'taupe', hex: '#9a8878' },
    plateado: { name: 'bronce', hex: '#8f6b3a' },
    // Madera (forest, pine, olive/moss y teal)
    verde: { name: 'verde bosque', hex: '#2f5a3c' },
    'verde botella': { name: 'verde pino', hex: '#1f4a3b' },
    'verde oliva': { name: 'verde oliva', hex: '#636a30' },
    turquesa: { name: 'teal', hex: '#1d7273' },
    // Fuego (brick red, burgundy, mahogany, burnt orange y coral, el rosa cálido de la paleta)
    rojo: { name: 'rojo ladrillo', hex: '#a63a2a' },
    burdeos: { name: 'burdeos', hex: '#5c1a2e' },
    granate: { name: 'caoba', hex: '#69291f' },
    naranja: { name: 'naranja quemado', hex: '#bf5a20' },
    rosa: { name: 'coral', hex: '#d0544b' },
    // Tierra (chocolate, warm beige, camel, mustard y terracotta)
    marrón: { name: 'chocolate', hex: '#4a2e27' },
    beige: { name: 'beige cálido', hex: '#cbb08a' },
    camel: { name: 'camel', hex: '#b3814f' },
    mostaza: { name: 'mostaza', hex: '#c4962a' },
    terracota: { name: 'terracota', hex: '#a8492f' },
  },
}

/**
 * Estación por defecto. Por ahora solo la usa su creadora, así que es Otoño profundo; cuando la app se
 * comparta, cada persona elegirá la suya (o se preguntará al empezar).
 */
export const DEFAULT_SEASON: SeasonId = 'otono-profundo'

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
