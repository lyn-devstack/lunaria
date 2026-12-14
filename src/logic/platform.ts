export type InstallKind =
  | 'instalada' // ya abierta como app desde la pantalla de inicio
  | 'ios-navegador-interno' // iPhone, dentro de WhatsApp/Instagram/etc.: ahí no existe la opción
  | 'ios-safari'
  | 'ios-otro' // iPhone con Chrome, Firefox, Edge…
  | 'android'
  | 'otro'

/** Navegadores incrustados de apps (WhatsApp, Instagram…) que no ofrecen «Añadir a pantalla de inicio». */
const IN_APP = /FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|Snapchat|TikTok|BytedanceWebview|Twitter|LinkedInApp|GSA\//i

/**
 * Qué instrucciones de instalación tienen sentido según cómo se está abriendo la app.
 * `standalone` es true si ya se abrió desde la pantalla de inicio.
 */
export const installKind = (userAgent: string, standalone: boolean): InstallKind => {
  if (standalone) return 'instalada'
  const ios = /iPhone|iPad|iPod/i.test(userAgent)
  if (ios) {
    if (IN_APP.test(userAgent)) return 'ios-navegador-interno'
    if (/CriOS|FxiOS|EdgiOS|OPiOS/i.test(userAgent)) return 'ios-otro'
    return 'ios-safari'
  }
  if (/Android/i.test(userAgent)) return 'android'
  return 'otro'
}

/** Lee el entorno real del navegador. */
export const currentInstallKind = (): InstallKind => {
  const nav = navigator as Navigator & { standalone?: boolean }
  const standalone = nav.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches === true
  return installKind(navigator.userAgent, standalone)
}
