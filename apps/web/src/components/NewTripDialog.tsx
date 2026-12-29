import { useState } from "react"
import { format } from "date-fns"
import { useMutation } from '@apollo/client/react'
import { Dialog as ReactDialog } from "@base-ui/react/dialog";

import { Dialog, DialogContent, DialogHeader, DialogTitle, Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, Input, Button, Field, FieldGroup, FieldLabel, FieldError, Calendar, Popover, PopoverContent, PopoverTrigger } from "@/components/ui"
import { graphql } from '../gql'
import '../lib/tripFragments'
import type { CreateTripInput, TripType } from '../gql/graphql';

const CREATE_TRIP = graphql(`
  mutation CreateTrip($input: CreateTripInput!) {
    createTrip(input: $input) { ...TripFields }
  }  
`)
const tripTypes = ["FRIENDS", "FAMILY", "SOLO", "WORK", "COUPLE", "OTHER"]
const initialTripValues: NewTripValues = { title: "", type: null, startDate: undefined, endDate: undefined, budget: "" }

const validateInput = (input: NewTripValues): Errors => {
  const e: Errors = {}

  if (!input.title.trim()) e.title = "Trip name is required"
  if (!input.type) e.type = "Pick a trip type"
  if (!input.startDate) e.startDate = "Start date is required"
  if (!input.endDate) e.endDate = "End date is required"
  if (input.startDate && input.endDate && input.endDate < input.startDate)
    e.endDate = "End date can't be before start date"
  if (input.budget && Number(input.budget) < 0) e.budget = "Budget can't be negative"

  return e
}

const toInput = (v: NewTripValues): CreateTripInput | null => {
  if (!v.title.trim() || !v.type || !v.startDate || !v.endDate) return null
  return {
    title: v.title.trim(),
    type: v.type,
    startDate: format(v.startDate, "yyyy-MM-dd"),
    endDate: format(v.endDate, "yyyy-MM-dd"),
    budget: v.budget ? Number(v.budget) : null,
  }
}

const NewTripDialog = ({ triggerHandler }: NewTripDialogProps) => {
  const [values, setValues] = useState<NewTripValues>(initialTripValues)
  const [errors, setErrors] = useState<Errors>({})
  const [createTrip, { loading, error, reset: resetMutation }] = useMutation(CREATE_TRIP, {
    refetchQueries: ["MyTrips"]
  })

  const set = <K extends keyof NewTripValues>(k: K, v: NewTripValues[K]) => {
    setValues(prev => ({ ...prev, [k]: v }))
  }

  const resetForm = () => {
    setValues(initialTripValues)
    setErrors({})
    resetMutation()
  }

  // clear old errors on reopen; typed values stay until Reset or a successful submit
  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      setErrors({})
      resetMutation()
    }
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const errs = validateInput(values)
    setErrors(errs)

    if (Object.keys(errs).length) return

    const input = toInput(values)
    if (!input) return

    try {
      await createTrip({ variables: { input } })
    } catch {
      return // keep the form filled in; the message comes from the mutation's error
    }

    resetForm()
    triggerHandler.close()
  }

  return (
    <Dialog handle={triggerHandler} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Trip</DialogTitle>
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

            {error && <FieldError>{error.message}</FieldError>}

            <Field orientation="horizontal">
              <Button type="button" variant="outline" onClick={resetForm}>
                Reset
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Submit"}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface NewTripDialogProps {
  triggerHandler: ReactDialog.Handle<string>
}

interface NewTripValues {
  title: string;
  type: TripType | null;
  startDate: Date | undefined;
  endDate: Date | undefined;
  budget?: string;
}

type Errors = Partial<Record<"title" | "type" | "startDate" | "endDate" | "budget", string>>

export default NewTripDialog