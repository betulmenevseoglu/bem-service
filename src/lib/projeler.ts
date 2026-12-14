import type { createClient } from '@/lib/supabase/server'

// Mühendise (iptal edilmemiş) iş emri atanmış projelerin id'leri
export async function atananProjeIdleri(
  supabase: Awaited<ReturnType<typeof createClient>>,
  muhendisId: string
): Promise<Set<string>> {
  const { data } = await supabase
    .from('is_emri_muhendisleri')
    .select('is_emri:is_emirleri!inner(proje_id, durum)')
    .eq('muhendis_id', muhendisId)

  const satirlar = (data ?? []) as unknown as { is_emri: { proje_id: string; durum: string } }[]
  return new Set(
    satirlar.filter(s => s.is_emri.durum !== 'iptal_edildi').map(s => s.is_emri.proje_id)
  )
}
