import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import Calendar from '@/components/Calendar'
import Link from 'next/link'
import { Plus, CalendarDays } from 'lucide-react'

export default async function CalendarPage() {
  const cookieStore = cookies()
  const supabase = createClient(cookieStore)
  
  const { data: { user } } = await supabase.auth.getUser()

  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('user_id', user?.id)
    .order('scheduled_at', { ascending: true })

  const scheduledCount = posts?.filter(p => p.scheduled_at && p.status === 'scheduled').length || 0

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Calendrier</h1>
          <p className="text-white/70 mt-2">
            <CalendarDays className="inline mr-2" size={18} />
            {scheduledCount} post{scheduledCount > 1 ? 's' : ''} programmé{scheduledCount > 1 ? 's' : ''}
          </p>
        </div>
        <Link
          href="/dashboard/create"
          className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-lg font-semibold hover:bg-white/90 transition"
        >
          <Plus size={20} />
          Nouveau post
        </Link>
      </div>

      {/* Légende */}
      <div className="rounded-xl p-4 border bg-white/10 border-white/10 mb-6">
        <div className="flex items-center gap-6">
          <span className="text-sm font-medium text-white/80">Légende :</span>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-sm text-white/70">Programmé</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-sm text-white/70">Publié</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm text-white/70">Échoué</span>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <Calendar posts={posts || []} />
    </div>
  )
}