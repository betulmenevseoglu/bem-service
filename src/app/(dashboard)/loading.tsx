import { Loader2 } from 'lucide-react'

// Menüye tıklanınca sunucu yanıtını beklerken anında geri bildirim
export default function Loading() {
  return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="animate-spin h-8 w-8 text-[#1FBFB8]" />
    </div>
  )
}
