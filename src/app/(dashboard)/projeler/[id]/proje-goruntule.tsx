'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Proje } from '@/types'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MalzemeSevkiyat } from './malzeme-sevkiyat'

export function ProjeGoruntule({ proje }: { proje: Proje }) {
  const [sekme, setSekme] = useState<'malzeme' | 'sevkiyat'>('malzeme')

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/projeler"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold truncate">{proje.ad}</h1>
          <p className="text-muted-foreground text-sm truncate">{proje.musteri_firma}</p>
        </div>
      </div>

      <Tabs value={sekme} onValueChange={v => setSekme(v as 'malzeme' | 'sevkiyat')}>
        <TabsList className="flex w-full">
          <TabsTrigger value="malzeme" className="flex-1">Malzemeler</TabsTrigger>
          <TabsTrigger value="sevkiyat" className="flex-1">Sevkiyatlar</TabsTrigger>
        </TabsList>
        <TabsContent value={sekme} className="mt-4">
          <MalzemeSevkiyat projeId={proje.id} bolum={sekme} saltOkunur />
        </TabsContent>
      </Tabs>
    </div>
  )
}
