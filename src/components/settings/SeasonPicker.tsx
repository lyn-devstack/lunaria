import { SEASONS, seasonPalette } from '../../data/seasons'
import type { SeasonId } from '../../types'
import { ColorSwatch } from '../ui/ColorSwatch'
import { TarotCard } from '../ui/TarotCard'

interface Props {
  value: SeasonId | undefined
  onChange: (id: SeasonId) => void
}

/** Elige la estación de color: decide qué tonos concretos se recomiendan (los elementos y % no cambian). */
export function SeasonPicker({ value, onChange }: Props) {
  const current = value ?? 'ninguna'
  const season = SEASONS.find((s) => s.id === current) ?? SEASONS[0]

  return (
    <TarotCard label="Tu estación de color">
      <div className="chips" role="radiogroup" aria-label="Estación de color" style={{ justifyContent: 'center' }}>
        {SEASONS.map((s) => (
          <button
            key={s.id}
            role="radio"
            aria-checked={current === s.id}
            className="chip"
            onClick={() => onChange(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <p className="muted small" style={{ textAlign: 'center', marginTop: 12 }}>
        {season.description}
      </p>

      {current !== 'ninguna' && (
        <>
          <div className="swatches swatches--palette">
            {seasonPalette(current).map((t) => (
              <ColorSwatch key={t.name + t.hex} tone={t} />
            ))}
          </div>
          {season.avoid && (
            <p className="notice">Evitamos: {season.avoid}.</p>
          )}
        </>
      )}

      <p className="muted small" style={{ textAlign: 'center', marginTop: 12 }}>
        Los elementos y las proporciones no cambian: tu estación solo decide qué tonos concretos te recomendamos.
      </p>
    </TarotCard>
  )
}
