import { describe, expect, it } from 'vitest'
import { installKind } from './platform'

const IPHONE_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const IPHONE_CHROME =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.6723.90 Mobile/15E148 Safari/604.1'
const IPHONE_INSTAGRAM =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22A3354 Instagram 350.0.0.10.100'
const IPHONE_FACEBOOK =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/450.0]'
const ANDROID_CHROME =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'
const DESKTOP =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'

describe('installKind', () => {
  it('si ya está abierta desde la pantalla de inicio → instalada (en cualquier dispositivo)', () => {
    expect(installKind(IPHONE_SAFARI, true)).toBe('instalada')
    expect(installKind(ANDROID_CHROME, true)).toBe('instalada')
  })
  it('iPhone con Safari', () => {
    expect(installKind(IPHONE_SAFARI, false)).toBe('ios-safari')
  })
  it('iPhone con Chrome/Firefox/Edge', () => {
    expect(installKind(IPHONE_CHROME, false)).toBe('ios-otro')
    expect(installKind(IPHONE_SAFARI.replace('Version/18.0', 'FxiOS/130.0'), false)).toBe('ios-otro')
  })
  it('iPhone dentro de Instagram o Facebook (navegador interno): no hay opción de instalar', () => {
    expect(installKind(IPHONE_INSTAGRAM, false)).toBe('ios-navegador-interno')
    expect(installKind(IPHONE_FACEBOOK, false)).toBe('ios-navegador-interno')
  })
  it('Android y ordenador', () => {
    expect(installKind(ANDROID_CHROME, false)).toBe('android')
    expect(installKind(DESKTOP, false)).toBe('otro')
  })
})
