// Hareketsizlik zaman aşımı: son etkileşim zamanı localStorage'da tutulur, böylece
// sekmeler arasında paylaşılır ve uygulama kapatılıp açıldığında da hesaplanabilir.
export const ZAMAN_ASIMI_MS = 30 * 60 * 1000
export const UYARI_MS = 60 * 1000

const ANAHTAR = 'bem-son-etkinlik'

export function etkinlikKaydet() {
  try { localStorage.setItem(ANAHTAR, String(Date.now())) } catch {}
}

export function sonEtkinlik(): number | null {
  try {
    const v = Number(localStorage.getItem(ANAHTAR))
    return v > 0 ? v : null
  } catch { return null }
}
