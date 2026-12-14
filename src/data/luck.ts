export interface LuckyDay {
  /** Colores del planeta en la tradición planetaria, como tonos BASE de los elementos (en orden de preferencia). */
  bases: string[]
  /** Frase corta sobre qué aporta el planeta ese día. */
  meaning: string
}

/**
 * Color de la suerte de cada día según su planeta (clave = Date.getDay(), 0 = domingo).
 * Las correspondencias planetarias varían según la fuente; esta es una versión popular y editable.
 * Se expresan en tonos base de los elementos, así que cada estación los traduce a su paleta.
 */
export const LUCKY: Record<number, LuckyDay> = {
  0: { bases: ['mostaza', 'naranja'], meaning: 'El Sol da vitalidad y brillo: su color es el dorado.' },
  1: { bases: ['blanco', 'crudo'], meaning: 'La Luna trae calma e intuición: su color es el de la perla.' },
  2: { bases: ['rojo', 'burdeos'], meaning: 'Marte da valentía y acción: su color es el rojo.' },
  3: { bases: ['mostaza', 'naranja'], meaning: 'Mercurio mueve las ideas y la comunicación: su color es el amarillo.' },
  4: { bases: ['azul oscuro', 'turquesa'], meaning: 'Júpiter trae expansión y buena fortuna: su color es el azul.' },
  5: { bases: ['verde', 'rosa'], meaning: 'Venus es amor, belleza y placer: sus colores son el verde y el rosa.' },
  6: { bases: ['negro', 'marrón'], meaning: 'Saturno da estructura y protección: su color es el negro.' },
}

/** Dónde llevar el color de la suerte: un detalle pequeño, fuera de las proporciones del look. */
export const LUCKY_WHERE = 'Un detalle pequeño, fuera de las proporciones: pañuelo, bolso, esmalte de uñas o labios.'
