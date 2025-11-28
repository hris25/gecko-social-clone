'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface PostsChartProps {
  data: {
    name: string
    publies: number
    programmes: number
    brouillons: number
  }[]
}

export default function PostsChart({ data }: PostsChartProps) {
  return (
    <div className="rounded-xl p-6 border bg-white/10 border-white/10">
      <h3 className="text-lg font-bold text-white mb-4">Posts par mois</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="name" stroke="#d1d5db" tick={{ fill: '#d1d5db' }} />
          <YAxis stroke="#d1d5db" tick={{ fill: '#d1d5db' }} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(17,24,39,0.9)', 
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              color: 'white'
            }}
            itemStyle={{ color: 'white' }}
            labelStyle={{ color: 'white' }}
            cursor={{ fill: 'rgba(255,255,255,0.06)' }}
          />
          <Legend wrapperStyle={{ color: 'white' }} />
          <Bar dataKey="publies" fill="#10b981" name="Publiés" radius={[8, 8, 0, 0]} />
          <Bar dataKey="programmes" fill="#3b82f6" name="Programmés" radius={[8, 8, 0, 0]} />
          <Bar dataKey="brouillons" fill="#9ca3af" name="Brouillons" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}