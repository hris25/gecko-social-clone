'use client'

import { Calendar as BigCalendar, dateFnsLocalizer, View } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { fr } from 'date-fns/locale'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { useState } from 'react'
import Link from 'next/link'

const locales = {
  fr: fr,
}

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { locale: fr }),
  getDay,
  locales,
})

interface Post {
  id: string
  content: string
  scheduled_at: string | null
  platforms: string[]
  status: string
}

interface CalendarProps {
  posts: Post[]
}

interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  resource: Post
}

export default function Calendar({ posts }: CalendarProps) {
  const [view, setView] = useState<View>('month')
  const [date, setDate] = useState(new Date())
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)

  // Transformer les posts en événements du calendrier
  const events: CalendarEvent[] = posts
    .filter(post => post.scheduled_at)
    .map(post => {
      const startDate = new Date(post.scheduled_at!)
      return {
        id: post.id,
        title: post.content.slice(0, 50) + (post.content.length > 50 ? '...' : ''),
        start: startDate,
        end: new Date(startDate.getTime() + 30 * 60000), // +30 minutes
        resource: post,
      }
    })

  const eventStyleGetter = (event: any) => {
    const calendarEvent = event as CalendarEvent
    const status = calendarEvent.resource.status
    let backgroundColor = '#6366f1' // indigo par défaut

    if (status === 'published') {
      backgroundColor = '#10b981' // vert
    } else if (status === 'failed') {
      backgroundColor = '#ef4444' // rouge
    } else if (status === 'scheduled') {
      backgroundColor = '#3b82f6' // bleu
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '6px',
        opacity: 0.9,
        color: 'white',
        border: 'none',
        display: 'block',
        padding: '4px 8px',
        fontSize: '13px',
      },
    }
  }

  return (
    <div>
      <style jsx global>{`
        .rbc-calendar {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 20px;
          backdrop-filter: blur(10px);
        }
        
        .rbc-header {
          padding: 12px 4px;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.9);
          border-bottom: 2px solid rgba(255, 255, 255, 0.1);
        }
        
        .rbc-today {
          background-color: rgba(255, 255, 255, 0.05);
        }
        
        .rbc-off-range-bg {
          background-color: rgba(255, 255, 255, 0.02);
        }
        
        .rbc-event {
          padding: 4px 6px;
          font-size: 13px;
        }
        
        .rbc-toolbar {
          padding: 16px 0;
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }
        
        .rbc-toolbar button {
          padding: 8px 16px;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.1);
          color: rgba(255, 255, 255, 0.8);
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .rbc-toolbar button:hover {
          background: rgba(255, 255, 255, 0.15);
          border-color: rgba(255, 255, 255, 0.2);
          color: rgba(255, 255, 255, 0.9);
        }
        
        .rbc-toolbar button.rbc-active {
          background: white;
          color: black;
          border-color: white;
        }
        
        .rbc-month-view {
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          overflow: hidden;
        }
        
        .rbc-day-bg {
          border-color: rgba(255, 255, 255, 0.1);
        }
        
        .rbc-date-cell {
          padding: 8px;
          font-weight: 500;
          color: rgba(255, 255, 255, 0.7);
        }
        
        .rbc-current .rbc-date-cell {
          color: white;
          font-weight: 700;
        }
      `}</style>

      <BigCalendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height: 600 }}
        view={view}
        onView={setView}
        {...({ date, onNavigate: (newDate: Date) => setDate(newDate) } as any)}
        views={['month', 'week', 'day', 'agenda']}
        eventPropGetter={eventStyleGetter}
        onSelectEvent={(event) => setSelectedEvent(event as CalendarEvent)}
        messages={{
          next: 'Suivant',
          previous: 'Précédent',
          today: "Aujourd'hui",
          month: 'Mois',
          week: 'Semaine',
          day: 'Jour',
          agenda: 'Agenda',
          date: 'Date',
          time: 'Heure',
          event: 'Événement',
          noEventsInRange: 'Aucun post programmé dans cette période.',
          showMore: (total) => `+ ${total} de plus`,
        }}
        culture="fr"
      />

      {/* Modal de détails */}
      {selectedEvent && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="rounded-xl p-6 max-w-lg w-full border bg-white/10 border-white/20 backdrop-blur"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-xl font-bold text-white">Détails du post</h3>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-white/70 hover:text-white text-2xl leading-none"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-white/80">Contenu</label>
                <p className="text-white mt-1">{selectedEvent.resource.content}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-white/80">Programmé pour</label>
                <p className="text-white mt-1">
                  {format(selectedEvent.start, 'PPP à HH:mm', { locale: fr })}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-white/80">Plateformes</label>
                <div className="flex gap-2 mt-1">
                  {selectedEvent.resource.platforms.map((platform) => (
                    <span
                      key={platform}
                      className="px-3 py-1 bg-white/10 text-white/80 rounded-full text-sm font-medium capitalize border border-white/10"
                    >
                      {platform}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-white/80">Statut</label>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-1 ${
                    selectedEvent.resource.status === 'published'
                      ? 'bg-green-500/20 text-green-300'
                      : selectedEvent.resource.status === 'scheduled'
                      ? 'bg-blue-500/20 text-blue-300'
                      : 'bg-white/10 text-white/80'
                  }`}
                >
                  {selectedEvent.resource.status === 'published'
                    ? 'Publié'
                    : selectedEvent.resource.status === 'scheduled'
                    ? 'Programmé'
                    : 'Brouillon'}
                </span>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Link
                href={`/dashboard/posts/${selectedEvent.id}/edit`}
                className="flex-1 bg-white text-black py-2 px-4 rounded-lg font-semibold hover:bg-white/90 transition text-center"
              >
                Modifier
              </Link>
              <button
                onClick={() => setSelectedEvent(null)}
                className="flex-1 border border-white/10 text-white/80 py-2 px-4 rounded-lg font-semibold hover:bg-white/10 transition"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}