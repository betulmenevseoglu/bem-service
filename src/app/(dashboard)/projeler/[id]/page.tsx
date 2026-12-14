import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { atananProjeIdleri } from '@/lib/projeler'
import { Proje } from '@/types'
import { ProjeYonetim, ProjeSekmesi } from './proje-yonetim'
import { ProjeGoruntule } from './proje-goruntule'

const SEKMELER: ProjeSekmesi[] = ['genel', 'adam-gun', 'malzemeler', 'sevkiyatlar']

export default async function ProjeSayfasi({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ sekme?: string }>
}) {
  const { id } = await params
  const { sekme } = await searchParams

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('rol').eq('id', user.id).single()

  if (profile?.rol === 'yonetici') {
    return <ProjeYonetim id={id} ilkSekme={SEKMELER.find(s => s === sekme) ?? 'genel'} />
  }

  // Saha mühendisi: yalnızca iş emri atanmış devreye alma projesini, salt okunur görür
  const atananlar = await atananProjeIdleri(supabase, user.id)
  if (!atananlar.has(id)) notFound()
  const { data: proje } = await supabase.from('projeler').select('*').eq('id', id).single()
  if (!proje || proje.proje_tipi !== 'devreye_alma') notFound()

  return <ProjeGoruntule proje={proje as Proje} />
}
