import { format } from "date-fns"

import type { CategoryType, TripFieldsFragment, UpdateTripItemInput } from "../gql/graphql"

export const NAME_MAX_LENGTH = 255
export const DESCRIPTION_MAX_LENGTH = 2000

export interface TripItemValues {
  title: string;
  category: CategoryType | null;
  date: Date | undefined;
  unscheduled: boolean;
  time: string;
  description: string;
}

export type TripItemErrors = Partial<Record<"title" | "category" | "date" | "description", string>>

export const validateTripItem = (input: TripItemValues, trip: TripFieldsFragment): TripItemErrors => {
  const e: TripItemErrors = {}

  if (!input.title.trim()) e.title = "Trip item name is required"
  else if (input.title.trim().length > NAME_MAX_LENGTH)
    e.title = `Trip item name can't be longer than ${NAME_MAX_LENGTH} characters`
  if (!input.category) e.category = "Pick a category"
  if (input.date && !input.unscheduled) {
    const day = format(input.date, "yyyy-MM-dd")
    if (day < trip.startDate || day > trip.endDate) e.date = "Date must be within the trip"
  }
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
  }
}
