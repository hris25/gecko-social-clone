'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Calendar, 
  PenSquare, 
  BarChart3, 
  Settings, 
  LogOut,
  Users,
  FileText
} from 'lucide-react'
import { logout } from '@/app/actions/auth'

const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
    { icon: FileText, label: 'Mes posts', href: '/dashboard/posts' }, // ⬅️ Ajoute cette ligne
    { icon: PenSquare, label: 'Créer un post', href: '/dashboard/create' },
    { icon: Calendar, label: 'Calendrier', href: '/dashboard/calendar' },
    { icon: Users, label: 'Comptes sociaux', href: '/dashboard/accounts' },
    { icon: BarChart3, label: 'Statistiques', href: '/dashboard/analytics' },
    { icon: Settings, label: 'Paramètres', href: '/dashboard/settings' },
  ]

export default function Sidebar() {
  const pathname = usePathname()


  return (
    <div className="h-screen w-64 bg-black text-white flex flex-col fixed left-0 top-0 border-r border-white/20">
      {/* Logo */}
      <div className="p-6 border-b border-white/20">
        <h1 className="text-2xl font-bold tracking-tight">Gecko Social</h1>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors border ${
                isActive 
                  ? 'bg-white text-black border-white' 
                  : 'text-white/70 hover:bg-white/10 hover:text-white border-white/10'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/20">
        <form action={logout}>
          <button
            type="submit"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors w-full border border-white/10"
          >
            <LogOut size={20} />
            <span>Déconnexion</span>
          </button>
        </form>
      </div>
    </div>
  )
}