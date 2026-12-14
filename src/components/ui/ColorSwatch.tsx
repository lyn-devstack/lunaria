import type { Tone } from '../../types'

interface Props {
  tone: Tone
  /** Marca el color como "el del día" (la estrella). */
  star?: boolean
}

export function ColorSwatch({ tone, star }: Props) {
  return (
    <div className={`swatch${star ? ' swatch--star' : ''}`}>
      <span className="swatch__dot" style={{ background: tone.hex }} />
      <span>
        {star && <span aria-hidden="true">✦ </span>}
        {tone.name}
      </span>
    </div>
  )
}
