'use client'

interface CharacterCounterProps {
  current: number
  max: number
}

export default function CharacterCounter({ current, max }: CharacterCounterProps) {
  const percentage = (current / max) * 100
  const isWarning = percentage > 80
  const isError = current > max

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all ${
            isError ? 'bg-red-500' : isWarning ? 'bg-orange-500' : 'bg-green-500'
          }`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <span
        className={`text-sm font-medium ${
          isError ? 'text-red-300' : isWarning ? 'text-orange-300' : 'text-white/70'
        }`}
      >
        {current} / {max}
      </span>
    </div>
  )
}