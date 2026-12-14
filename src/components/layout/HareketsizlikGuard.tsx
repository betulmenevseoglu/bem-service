'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { etkinlikKaydet, sonEtkinlik, UYARI_MS, ZAMAN_ASIMI_MS } from '@/lib/oturum'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'

const OLAYLAR = ['pointerdown', 'pointermove', 'keydown', 'input', 'wheel', 'touchstart'] as const

export function HareketsizlikGuard() {
  const [kalanSaniye, setKalanSaniye] = useState<number | null>(null)
  const cikiliyor = useRef(false)

  const cikisYap = useCallback(async () => {
    if (cikiliyor.current) return
    cikiliyor.current = true
    // scope: 'local' — yalnızca bu cihazdaki oturum kapanır, diğer cihazlar etkilenmez
    const { error } = await createClient().auth.signOut({ scope: 'local' })
    if (error) {
      // Sunucuya ulaşılamazsa oturum çerezlerini elle sil
      document.cookie.split(';')
        .map(c => c.split('=')[0].trim())
        .filter(ad => ad.includes('auth-token'))
        .forEach(ad => { document.cookie = `${ad}=; path=/; max-age=0` })
    }
    window.location.href = '/login?error=zaman-asimi'
  }, [])

  useEffect(() => {
    function kontrol() {
      const son = sonEtkinlik()
      if (son === null) { etkinlikKaydet(); return }
      const kalan = ZAMAN_ASIMI_MS - (Date.now() - son)
      if (kalan <= 0) cikisYap()
      else setKalanSaniye(kalan <= UYARI_MS ? Math.ceil(kalan / 1000) : null)
    }

    let sonYazma = 0
    function etkinlik() {
      const simdi = Date.now()
      if (simdi - sonYazma < 1000) return
      const son = sonEtkinlik()
      // Süre çoktan dolmuşsa (örn. telefon uykudan döndü) ilk dokunuş oturumu uzatmasın
      if (son !== null && simdi - son >= ZAMAN_ASIMI_MS) { cikisYap(); return }
      sonYazma = simdi
      etkinlikKaydet()
      setKalanSaniye(null)
    }

    kontrol()
    const zamanlayici = setInterval(kontrol, 1000)
    OLAYLAR.forEach(o => window.addEventListener(o, etkinlik, { capture: true, passive: true }))
    document.addEventListener('visibilitychange', kontrol)

    return () => {
      clearInterval(zamanlayici)
      OLAYLAR.forEach(o => window.removeEventListener(o, etkinlik, { capture: true }))
      document.removeEventListener('visibilitychange', kontrol)
    }
  }, [cikisYap])

  function devamEt() {
    etkinlikKaydet()
    setKalanSaniye(null)
  }

  return (
    <Dialog open={kalanSaniye !== null} onOpenChange={(o) => { if (!o) devamEt() }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Oturumunuz kapanmak üzere</DialogTitle>
          <DialogDescription>
            Bir süredir işlem yapmadınız. {kalanSaniye} saniye içinde çıkış yapılacak.
            Kaydedilmemiş bilgiler kaybolur.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={devamEt}>Devam Et</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
