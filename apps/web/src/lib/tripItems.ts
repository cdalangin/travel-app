import { Dialog as ReactDialog } from "@base-ui/react/dialog";
import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";

import type { TripItemFieldsFragment } from '../gql/graphql'

export const UNSCHEDULED = "Unscheduled"
export const TRANSPORT_MARGIN_DAYS = 2
export const MAX_END_DAY_OFFSET = 3

export const shiftDay = (day: string, by: number) => format(addDays(parseISO(day), by), "yyyy-MM-dd")

export const endDayOffset = (item: { dayDate?: string | null; endDate?: string | null }) =>
  item.dayDate && item.endDate ? differenceInCalendarDays(parseISO(item.endDate), parseISO(item.dayDate)) : 0

export const formatTimeRange = (item: TripItemFieldsFragment) => {
  if (!item.startTime) return null
  if (!item.endTime) return item.startTime.slice(0, 5)
  const offset = endDayOffset(item)
  const later = offset ? ` (+${offset} ${offset === 1 ? "day" : "days"})` : ""
  return `${item.startTime.slice(0, 5)} – ${item.endTime.slice(0, 5)}${later}`
}

export const byTimeThenPosition = (a: TripItemFieldsFragment, b: TripItemFieldsFragment) => {
  if (a.startTime === b.startTime) return a.position - b.position
  if (!a.startTime) return 1
  if (!b.startTime) return -1
  return a.startTime.localeCompare(b.startTime)
}

export interface TripItemDialogHandlers {
  editHandler: ReactDialog.Handle<TripItemFieldsFragment>;
  deleteHandler: ReactDialog.Handle<TripItemFieldsFragment>;
}
