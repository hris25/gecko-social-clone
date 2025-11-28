declare module 'react-big-calendar' {
    import { ComponentType } from 'react'
  
    export type View = 'month' | 'week' | 'day' | 'agenda'
    export type Navigate = 'PREV' | 'NEXT' | 'TODAY' | 'DATE'
  
    export interface Event {
      title: string
      start: Date
      end: Date
      resource?: any
      [key: string]: any
    }
  
    export interface CalendarProps {
      localizer: any
      events: Event[]
      startAccessor?: string | ((event: Event) => Date)
      endAccessor?: string | ((event: Event) => Date)
      titleAccessor?: string | ((event: Event) => string)
      style?: React.CSSProperties
      className?: string
      view?: View
      views?: View[] | { [key: string]: boolean | ComponentType }
      onView?: (view: View) => void
      onNavigate?: (date: Date, view: View, action: Navigate) => void
      onSelectEvent?: (event: Event, e: React.SyntheticEvent) => void
      onSelectSlot?: (slotInfo: { start: Date; end: Date; slots: Date[] }) => void
      selectable?: boolean
      popup?: boolean
      toolbar?: boolean
      messages?: { [key: string]: string | ((total: number) => string) }
      culture?: string
      formats?: { [key: string]: any }
      components?: { [key: string]: ComponentType }
      eventPropGetter?: (event: Event) => { style?: React.CSSProperties; className?: string }
      slotPropGetter?: (date: Date) => { style?: React.CSSProperties; className?: string }
      dayPropGetter?: (date: Date) => { style?: React.CSSProperties; className?: string }
    }
  
    export const Calendar: ComponentType<CalendarProps>
  
    export function dateFnsLocalizer(config: {
      format: (date: Date, formatString: string, options?: any) => string
      parse: (dateString: string, formatString: string, referenceDate: Date, options?: any) => Date
      startOfWeek: (date: Date, options?: any) => Date
      getDay: (date: Date) => number
      locales?: { [key: string]: any }
    }): any
  
    export default Calendar
  }