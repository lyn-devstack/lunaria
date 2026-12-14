import { ELEMENT_NAME } from '../../data/elements'
import type { LuckyColor } from '../../logic/luck'
import { limitText } from '../../logic/recommend'
import type { Look, Role } from '../../types'
import { ColorSwatch } from '../ui/ColorSwatch'
import { TarotCard } from '../ui/TarotCard'
import { ProportionBar } from './ProportionBar'

const ROLE_LABEL: Record<Role, string> = { BASE: 'Base', PUENTE: 'Puente', ACENTO: 'Acento' }

/** Qué significa cada rol, en una línea y sin jerga. */
const ROLE_HELP: Record<Role, string> = {
  BASE: 'la mayor parte de tu look',
  PUENTE: 'une tu color con el del día',
  ACENTO: 'solo un toque, en los detalles',
}

/** "Tu look de hoy": la ÚNICA sección que dice qué ponerse. */
export function TodayLook({ look, luck }: { look: Look; luck: LuckyColor }) {
  const withAlternatives = look.parts.filter((p) => p.alternatives.length > 0)

  return (
    <TarotCard label="Tu look de hoy" highlight>
      <p className="look-help">Todo lo de esta tarjeta es lo que te pones, en estas proporciones.</p>

      <ProportionBar parts={look.parts} />
      <p className="look-style">
        <strong>{look.style.label}</strong> · {look.style.help}
      </p>

      <ul className="legend">
        {look.parts.map((p) => {
          const isStar = p.tones[0].name === luck.tone.name
          return (
            <li key={p.element} className="legend__item">
              <span className="legend__dots" aria-hidden="true">
                <span style={{ background: p.tones[0].hex }} />
              </span>
              <span>
                <span className="legend__role">
                  {ROLE_LABEL[p.role]} · {ELEMENT_NAME[p.element]}
                  {isStar && <span className="legend__star"> · ✦ color del día</span>}
                </span>
                <span className="legend__help">{ROLE_HELP[p.role]}</span>
                <span className="legend__tones">{p.tones[0].name}</span>
              </span>
              <span className="legend__pct">{p.pct}%</span>
            </li>
          )
        })}
      </ul>

      <p className="look-sentence">{look.sentence}</p>
      <p className="look-why">{look.why}</p>

      {look.warning && (
        <p className="look-warning">
          <span aria-hidden="true">✦</span>
          {look.warning}
        </p>
      )}
      <p className="look-limit">{limitText(look.limit)}</p>

      {withAlternatives.length > 0 && (
        <div className="alts">
          <h3 className="alts__title">Alternativas</h3>
          <p className="muted small">
            Si no quieres alguno de estos colores, estos le quedan cerca y combinan igual con el resto.
          </p>
          {withAlternatives.map((p) => (
            <div key={p.element} className="alts__row">
              <p className="alts__label">En vez de {p.tones[0].name}</p>
              <div className="swatches swatches--row">
                {p.alternatives.map((t) => (
                  <ColorSwatch key={t.name} tone={t} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {look.pops.length > 0 && (
        <div className="alts">
          <h3 className="alts__title">Toques de color</h3>
          <p className="muted small">
            Tu look de hoy es sobrio. Si quieres animarlo, un detalle pequeño (pañuelo, bolso, esmalte o labios) en
            uno de estos, fuera de las proporciones.
          </p>
          <div className="swatches swatches--row">
            {look.pops.map((t) => (
              <ColorSwatch key={t.name} tone={t} />
            ))}
          </div>
        </div>
      )}
    </TarotCard>
  )
}
