export { cn } from "cn"
import { differenceInCalendarDays, parseISO } from 'date-fns'

export function getDaysLeft(startDate: string): string {
  const days = differenceInCalendarDays(parseISO(startDate), new Date())
  if (days === 0) return 'Today'

  const count = Math.abs(days)
  const unit = count === 1 ? 'day' : 'days'
  return `${count} ${unit} ${days > 0 ? 'left' : 'ago'}`
}
