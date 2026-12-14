export type Element = 'agua' | 'metal' | 'madera' | 'fuego' | 'tierra'

export type Role = 'BASE' | 'PUENTE' | 'ACENTO'

export type Relation = 'fuerte' | 'ideal' | 'consume' | 'choque-U' | 'choque-D'

export type MetalName = 'oro amarillo' | 'oro blanco' | 'oro rosa' | 'plata'

export type JewelType = 'anillo' | 'colgante' | 'pulsera' | 'pendientes' | 'otro'

/** Estación de color de la usuaria. 'ninguna' usa los colores originales de cada elemento. */
export type SeasonId = 'ninguna' | 'otono-profundo'

export interface Tone {
  name: string
  hex: string
  /** Nombre del tono base del elemento en el que se apoya (p. ej. "verde pino" → "verde botella"). */
  base?: string
  /** Elementos de usuaria para los que este tono es el "más cercano" a su energía. */
  affinity: Element[]
}

export interface LookPart {
  element: Element
  pct: number
  role: Role
  /** Tonos sugeridos, ordenados del más cercano a la usuaria al menos cercano. */
  tones: Tone[]
  /** Alternativas a este color: misma energía y colores vecinos en la rueda, que combinan igual. */
  alternatives: Tone[]
}

export interface Look {
  relation: Relation
  parts: LookPart[]
  /** Estilo del look principal según la teoría del color. */
  style: { label: string; help: string }
  /** Toques de color para animar un look sobrio (vacío si el look ya tiene color). */
  pops: Tone[]
  /** Elemento que controla a la usuaria y cuánto puede aparecer en el look. */
  limit: { element: Element; maxPct: number; inLook: boolean }
  warning?: string
  why: string
  sentence: string
}

/** Una piedra con su elemento (del catálogo, o elegido por la usuaria si es "otra piedra"). */
export interface Stone {
  name: string
  element: Element
}

/** Una joya real de la usuaria: tipo + metal + cero o más piedras. */
export interface Piece {
  id: string
  type: JewelType
  metal: MetalName
  stones: Stone[]
  name?: string
}

export interface Profile {
  version: 2
  onboarded: boolean
  element: Element
  /** Estación de color; si falta, se tratan como 'ninguna'. */
  season?: SeasonId
  birthMonth?: number
  birthYear?: number
  beforeFeb4?: boolean
  jewelry: Piece[]
}
