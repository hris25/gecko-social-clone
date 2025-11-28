'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

interface PlatformsChartProps {
  data: {
    name: string
    value: number
  }[]
}

const COLORS: { [key: string]: string } = {
  Facebook: '#1877f2',
  Instagram: '#e4405f',
  'Twitter/X': '#1da1f2',
  LinkedIn: '#0a66c2',
  YouTube: '#ff0000',
}

export default function PlatformsChart({ data }: PlatformsChartProps) {
  return (
    <div className="rounded-xl p-6 border bg-white/10 border-white/10">
      <h3 className="text-lg font-bold text-white mb-4">Répartition par plateforme</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={(entry: any) => `${entry.name} ${((entry.percent as number) * 100).toFixed(0)}%`}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#6b7280'} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(17,24,39,0.9)', 
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              color: 'white'
            }}
            itemStyle={{ color: 'white' }}
            labelStyle={{ color: 'white' }}
          />
          <Legend wrapperStyle={{ color: 'white' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}