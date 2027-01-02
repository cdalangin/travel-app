import { useState } from "react"
import { format, parseISO } from "date-fns"
import { useMutation } from '@apollo/client/react'
import { Dialog as ReactDialog } from "@base-ui/react/dialog";

import { Dialog, DialogContent, DialogHeader, DialogTitle, Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, Input, Button, Field, FieldGroup, FieldLabel, FieldError, Calendar, Popover, PopoverContent, PopoverTrigger } from "@/components/ui"
import { graphql } from '../gql'
import '../lib/tripFragments'
import type { CreateTripInput, TripFieldsFragment, TripType } from '../gql/graphql';
import { useUpdateTrip } from '@/lib/tripActions';
import { newDestination, resolveDates, validateDestinations, type DestinationValue } from '@/lib/destinations';
import DestinationFields from './DestinationFields';
import ErrorAlert from "./ErrorAlert"
import { allowedDays } from "@/lib/tripItemForm"

const CREATE_TRIP = graphql(`
  mutation CreateTrip($input: CreateTripInput!) {
    createTrip(input: $input) { ...TripFields }
  }  
`)
const tripTypes = ["FRIENDS", "FAMILY", "SOLO", "WORK", "COUPLE", "OTHER"]
const toDay = (date: Date | undefined) => date ? format(date, "yyyy-MM-dd") : ""

const initialTripValues = (): TripValues => ({
  title: "", type: null, startDate: undefined, endDate: undefined, budget: "", destinations: [newDestination()]
})

const fromTrip = (trip: TripFieldsFragment): TripValues => ({
  title: trip.title,
  type: trip.type,
  startDate: parseISO(trip.startDate),
  endDate: parseISO(trip.endDate),
  budget: trip.budget?.toString() ?? "",
  destinations: trip.destinations.length === 0 ? [newDestination()] : trip.destinations.map((destination) =>
    newDestination({
      city: { placeId: destination.placeId, city: destination.city, country: destination.country },
      arrival: destination.arrivalDate,
      departure: destination.departureDate,
    })),
})

// itinerary items that a new date range would leave outside the trip
const countItemsOutside = (trip: TripFieldsFragment, startDate: Date, endDate: Date) => {
  const start = format(startDate, "yyyy-MM-dd")
  const end = format(endDate, "yyyy-MM-dd")
  return trip.items.filter(({ category, dayDate }) => {
    const { first, last } = allowedDays({ startDate: start, endDate: end }, category)
    return dayDate && (dayDate < first || dayDate > last)
  }).length
}

const validateInput = (input: TripValues, trip?: TripFieldsFragment): Errors => {
  const e: Errors = {}

  if (!input.title.trim()) e.title = "Trip name is required"
  if (!input.type) e.type = "Pick a trip type"
  if (!input.startDate) e.startDate = "Start date is required"
  if (!input.endDate) e.endDate = "End date is required"
  if (input.startDate && input.endDate && input.endDate < input.startDate)
    e.endDate = "End date can't be before start date"
  else if (trip && input.startDate && input.endDate) {
    const outside = countItemsOutside(trip, input.startDate, input.endDate)
    if (outside)
      e.endDate = `${outside} itinerary ${outside === 1 ? "item falls" : "items fall"} outside these dates`
  }
  if (input.budget && Number(input.budget) < 0) e.budget = "Budget can't be negative"
  const destinationError = validateDestinations(input.destinations, toDay(input.startDate), toDay(input.endDate))
  if (destinationError) e.destinations = destinationError

  return e
}

const toInput = (v: TripValues): CreateTripInput | null => {
  if (!v.title.trim() || !v.type || !v.startDate || !v.endDate) return null
  return {
    title: v.title.trim(),
    type: v.type,
    startDate: format(v.startDate, "yyyy-MM-dd"),
    endDate: format(v.endDate, "yyyy-MM-dd"),
    budget: v.budget ? Number(v.budget) : null,
    destinations: resolveDates(v.destinations, toDay(v.startDate), toDay(v.endDate)).map((destination) => ({
      placeId: destination.city!.placeId,
      arrivalDate: destination.arrival,
      departureDate: destination.departure,
    })),
  }
}

// creates a trip, or edits one when `trip` is passed
const TripDialog = ({ triggerHandler, trip }: TripDialogProps) => {
  const startingValues = () => trip ? fromTrip(trip) : initialTripValues()
  const [values, setValues] = useState<TripValues>(startingValues)
  const [errors, setErrors] = useState<Errors>({})
  const [createTrip, createState] = useMutation(CREATE_TRIP, {
    refetchQueries: ["MyTrips"]
  })
  const [updateTrip, updateState] = useUpdateTrip()
  const { loading, error, reset: resetMutation } = trip ? updateState : createState

  const set = <K extends keyof TripValues>(k: K, v: TripValues[K]) => {
    setValues(prev => ({ ...prev, [k]: v }))
  }

  const resetForm = () => {
    setValues(startingValues())
    setErrors({})
    resetMutation()
  }

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      // an edit always starts from the saved trip; a new trip keeps what was typed
      if (trip) setValues(fromTrip(trip))
      setErrors({})
      resetMutation()
    }
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const errs = validateInput(values, trip)
    setErrors(errs)

    if (Object.keys(errs).length) return

    const input = toInput(values)
    if (!input) return

    try {
      if (trip) await updateTrip({ variables: { id: trip.id, input } })
      else await createTrip({ variables: { input } })
    } catch {
      return
    }

    resetForm()
    triggerHandler.close()
  }

  return (
    <Dialog handle={triggerHandler} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{trip ? "Edit Trip" : "New Trip"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit}>
          <FieldGroup>
            <Field data-invalid={!!errors.title}>
              <FieldLabel htmlFor="trip-name">Trip Name</FieldLabel>
              <Input id="trip-name" placeholder="Trip Name" value={values.title} onChange={e => set("title", e.target.value)} />
              {errors.title && <FieldError>{errors.title}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.type}>
              <FieldLabel htmlFor="trip-type">Trip Type</FieldLabel>
              <Combobox
                id="trip-type"
                items={tripTypes}
                itemToStringValue={(type: string) => type}
                value={values.type}
                onValueChange={v => set("type", v as TripType | null)}
              >
                <ComboboxInput placeholder="Select" />
                <ComboboxContent>
                  <ComboboxList>
                    {(type: string) => (
                      <ComboboxItem key={type} value={type}>
                        {type}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
              {errors.type && <FieldError>{errors.type}</FieldError>}
            </Field>

            <Field className="mx-auto w-44" data-invalid={!!errors.startDate}>
              <FieldLabel htmlFor="start-date">Start Date</FieldLabel>
              <Popover>
                <PopoverTrigger render={<Button variant="outline" id="start-date" className="justify-start font-normal">{values.startDate ? format(values.startDate, "PPP") : <span>Pick a date</span>}</Button>} />
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={values.startDate}
                    onSelect={d => set("startDate", d)}
                    defaultMonth={values.startDate}
                  />
                </PopoverContent>
              </Popover>
              {errors.startDate && <FieldError>{errors.startDate}</FieldError>}
            </Field>

            <Field className="mx-auto w-44" data-invalid={!!errors.endDate}>
              <FieldLabel htmlFor="end-date">End Date</FieldLabel>
              <Popover>
                <PopoverTrigger render={<Button variant="outline" id="end-date" className="justify-start font-normal">{values.endDate ? format(values.endDate, "PPP") : <span>Pick a date</span>}</Button>} />
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={values.endDate}
                    onSelect={d => set("endDate", d)}
                    defaultMonth={values.endDate}
                  />
                </PopoverContent>
              </Popover>
              {errors.endDate && <FieldError>{errors.endDate}</FieldError>}
            </Field>

            <DestinationFields
              destinations={values.destinations}
              start={toDay(values.startDate)}
              end={toDay(values.endDate)}
              error={errors.destinations}
              onChange={(destinations) => set("destinations", destinations)}
            />

            <Field data-invalid={!!errors.budget}>
              <FieldLabel htmlFor="budget">Budget</FieldLabel>
              <Input
                id="budget"
                type="number"
                min="0"
                step="0.01"
                placeholder="Set budget"
                value={values.budget ?? ""}
                onChange={e => set("budget", e.target.value)}
              />
              {errors.budget && <FieldError>{errors.budget}</FieldError>}
            </Field>

            {error && <ErrorAlert message={error.message} />}

            <Field orientation="horizontal">
              <Button type="button" variant="outline" onClick={resetForm}>
                Reset
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : trip ? "Save" : "Submit"}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface TripDialogProps {
  triggerHandler: ReactDialog.Handle<string>
  trip?: TripFieldsFragment
}

interface TripValues {
  title: string;
  type: TripType | null;
  startDate: Date | undefined;
  endDate: Date | undefined;
  budget?: string;
  destinations: DestinationValue[];
}

type Errors = Partial<Record<"title" | "type" | "startDate" | "endDate" | "budget" | "destinations", string>>

export default TripDialog