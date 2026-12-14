import type { DayInfo } from '../../data/days'
import { ELEMENT_NAME } from '../../data/elements'
import { seasonTones } from '../../data/seasons'
import type { LuckyColor } from '../../logic/luck'
import type { SeasonId } from '../../types'
import { ColorSwatch } from '../ui/ColorSwatch'
import { ElementGlyph } from '../ui/ElementGlyph'
import { TarotCard } from '../ui/TarotCard'

interface Props {
  day: DayInfo
  luck: LuckyColor
  season?: SeasonId
}

export function DayEnergy({ day, luck, season }: Props) {
  return (
    <TarotCard label="Energía del día">
      <div className="element-hero">
        <div className="element-hero__glyph">
          <ElementGlyph element={luck.element} />
        </div>
        <div>
          <p className="element-hero__name">{ELEMENT_NAME[luck.element]}</p>
          <p className="element-hero__sub">
            {day.name} · {day.planet}
          </p>
        </div>
      </div>

      <p className="luck-line">
        Color de la suerte: <strong>{luck.tone.name}</strong>
      </p>
      <p className="muted small">{luck.meaning}</p>

      <div className="swatches">
        {seasonTones(season, luck.element).map((t) => (
          <ColorSwatch key={t.name} tone={t} star={t.name === luck.tone.name} />
        ))}
      </div>

      <p className="notice">Esto es la energía del día, no lo que tienes que ponerte.</p>
    </TarotCard>
  )
}
