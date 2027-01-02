import { format } from "date-fns"

import type { CategoryType, TripFieldsFragment, UpdateTripItemInput } from "../gql/graphql"
import { shiftDay, TRANSPORT_MARGIN_DAYS } from "./tripItems"

export const NAME_MAX_LENGTH = 255
export const DESCRIPTION_MAX_LENGTH = 2000

export interface TripItemValues {
  title: string;
  category: CategoryType | null;
  date: Date | undefined;
  unscheduled: boolean;
  time: string;
  endTime: string;
  endsAfter: number;
  cost: string;
  description: string;
}

export type TripItemErrors = Partial<Record<"title" | "category" | "date" | "description" | "endTime" | "cost", string>>

export const allowedDays = (trip: Pick<TripFieldsFragment, "startDate" | "endDate">, category: CategoryType | null) => {
  const margin = category === "TRANSPORT" ? TRANSPORT_MARGIN_DAYS : 0
  return { first: shiftDay(trip.startDate, -margin), last: shiftDay(trip.endDate, margin) }
}

export const validateTripItem = (input: TripItemValues, trip: TripFieldsFragment): TripItemErrors => {
  const e: TripItemErrors = {}

  if (!input.title.trim()) e.title = "Trip item name is required"
  else if (input.title.trim().length > NAME_MAX_LENGTH)
    e.title = `Trip item name can't be longer than ${NAME_MAX_LENGTH} characters`
  if (!input.category) e.category = "Pick a category"
  if (input.date && !input.unscheduled) {
    const day = format(input.date, "yyyy-MM-dd")
    const { first, last } = allowedDays(trip, input.category)
    if (day < first || day > last) e.date = "Date must be within the trip"
  }
  if (input.endTime && !input.time) e.endTime = "Add a start time first"
  else if (input.endTime && input.category !== "TRANSPORT" && !input.endsAfter && input.endTime <= input.time)
    e.endTime = "End time must be after the start time"
  if (input.cost && !(Number(input.cost) >= 0)) e.cost = "Cost can't be negative"
  if (input.description.trim().length > DESCRIPTION_MAX_LENGTH)
    e.description = `Description can't be longer than ${DESCRIPTION_MAX_LENGTH} characters`

  return e
}

export const toItemDetails = (v: TripItemValues, dayDate: string | null): UpdateTripItemInput | null => {
  if (!v.title.trim() || !v.category) return null
  return {
    title: v.title.trim(),
    category: v.category,
    startTime: v.time || null,
    description: v.description.trim() || null,
    dayDate,
    endTime: v.endTime || null,
    endDate: dayDate && v.endTime && v.endsAfter ? shiftDay(dayDate, v.endsAfter) : null,
    cost: v.cost === "" ? null : Number(v.cost),
  }
}
