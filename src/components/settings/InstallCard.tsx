import { currentInstallKind, type InstallKind } from '../../logic/platform'
import { TarotCard } from '../ui/TarotCard'

const IOS_STEPS = (
  <ol className="install-steps">
    <li>
      Abre Lunaria en <strong>Safari</strong>.
    </li>
    <li>
      Toca el botón <strong>Compartir</strong> (el cuadrado con la flecha hacia arriba).
    </li>
    <li>
      <strong>Desliza el menú hacia abajo</strong> y elige <strong>«Añadir a pantalla de inicio»</strong>.
    </li>
    <li>
      Toca <strong>Añadir</strong>. Ya tienes el icono en tu pantalla principal.
    </li>
  </ol>
)

/** Instrucciones de instalación adaptadas a cómo está abriendo la app la usuaria. */
export function InstallCard({ kind = currentInstallKind() }: { kind?: InstallKind }) {
  return (
    <TarotCard label="Instálala en tu móvil">
      {kind === 'instalada' && (
        <p className="muted" style={{ textAlign: 'center' }}>
          Ya la tienes instalada como app ✦
        </p>
      )}

      {kind === 'ios-navegador-interno' && (
        <>
          <p className="install-warning">
            Estás abriendo Lunaria dentro de otra app (WhatsApp, Instagram…), y ahí{' '}
            <strong>no existe</strong> la opción de instalar.
          </p>
          <ol className="install-steps">
            <li>
              Toca el botón de <strong>⋯</strong> o el icono de la brújula y elige{' '}
              <strong>«Abrir en Safari»</strong>. Si no lo ves, copia el enlace y pégalo en Safari.
            </li>
            <li>Ya en Safari, sigue estos pasos:</li>
          </ol>
          {IOS_STEPS}
        </>
      )}

      {kind === 'ios-safari' && IOS_STEPS}

      {kind === 'ios-otro' && (
        <>
          <p className="install-warning">
            Para instalarla en iPhone es más fiable hacerlo desde <strong>Safari</strong>.
          </p>
          {IOS_STEPS}
        </>
      )}

      {kind === 'android' && (
        <ul className="install-steps">
          <li>
            <strong>Android (Chrome):</strong> abre el menú ⋮ y elige «Instalar app» o «Añadir a pantalla de
            inicio».
          </li>
        </ul>
      )}

      {kind === 'otro' && (
        <ul className="install-steps">
          <li>
            <strong>iPhone (Safari):</strong> Compartir → «Añadir a pantalla de inicio».
          </li>
          <li>
            <strong>Android (Chrome):</strong> menú ⋮ → «Instalar app».
          </li>
        </ul>
      )}

      {kind !== 'instalada' && (
        <p className="muted small" style={{ marginTop: 8 }}>
          Se abrirá a pantalla completa, como una app.
        </p>
      )}
    </TarotCard>
  )
}
