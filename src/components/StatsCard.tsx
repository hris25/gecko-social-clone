import { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string | number
  change?: number
  icon: LucideIcon
  color: string
}

export default function StatsCard({ title, value, change, icon: Icon, color }: StatsCardProps) {
  return (
    <div className="rounded-xl p-6 border bg-white/10 border-white/10">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-white/70">{title}</p>
          <p className="text-3xl font-bold text-white mt-2">{value}</p>
          {change !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              <span className={`text-sm font-medium ${change >= 0 ? 'text-green-300' : 'text-red-300'}`}>
                {change >= 0 ? '+' : ''}{change}%
              </span>
              <span className="text-sm text-white/60">vs. mois dernier</span>
            </div>
          )}
        </div>
        <div className={`${color} p-4 rounded-xl`}>
          <Icon size={28} className="text-white" />
        </div>
      </div>
    </div>
  )
}