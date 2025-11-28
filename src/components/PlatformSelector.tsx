'use client'

import { Facebook, Instagram, Twitter, Linkedin, Youtube } from 'lucide-react'
import { useState } from 'react'

const platforms = [
  { id: 'facebook', name: 'Facebook', icon: Facebook, color: 'bg-blue-600' },
  { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'bg-pink-600' },
  { id: 'twitter', name: 'Twitter/X', icon: Twitter, color: 'bg-sky-500' },
  { id: 'linkedin', name: 'LinkedIn', icon: Linkedin, color: 'bg-blue-700' },
  { id: 'youtube', name: 'YouTube', icon: Youtube, color: 'bg-red-600' },
]

interface PlatformSelectorProps {
  defaultSelected?: string[]
}

export default function PlatformSelector({ defaultSelected = [] }: PlatformSelectorProps) {
  const [selected, setSelected] = useState<string[]>(defaultSelected)

  const togglePlatform = (platformId: string) => {
    if (selected.includes(platformId)) {
      setSelected(selected.filter(id => id !== platformId))
    } else {
      setSelected([...selected, platformId])
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-3">
        Plateformes de publication *
      </label>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {platforms.map((platform) => {
          const Icon = platform.icon
          const isSelected = selected.includes(platform.id)
          
          return (
            <div key={platform.id}>
              <input
                type="checkbox"
                id={platform.id}
                name="platforms"
                value={platform.id}
                checked={isSelected}
                onChange={() => togglePlatform(platform.id)}
                className="hidden"
              />
              <label
                htmlFor={platform.id}
                className={`flex flex-col items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  isSelected
                    ? `${platform.color} border-transparent text-white`
                    : 'border-gray-300 text-gray-700 hover:border-gray-400'
                }`}
              >
                <Icon size={24} className="mb-2" />
                <span className="text-sm font-medium">{platform.name}</span>
              </label>
            </div>
          )
        })}
      </div>
      {selected.length === 0 && (
        <p className="text-red-500 text-sm mt-2">Sélectionne au moins une plateforme</p>
      )}
    </div>
  )
}