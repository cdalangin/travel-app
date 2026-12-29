import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Dialog as ReactDialog } from "@base-ui/react/dialog";
import { format, parseISO } from "date-fns";

import * as UI from "@/components/ui";
import { graphql } from "../gql";
import type { CategoryType, CreateTripItemInput, TripFieldsFragment } from "../gql/graphql";
import "../lib/tripFragments";

const CREATE_TRIP_ITEM = graphql(`
  mutation CreateTripItem($input: CreateTripItemInput!) {
    createTripItem(input: $input) { ...TripItemFields }
  }
`)

const NAME_MAX_LENGTH = 255
const DESCRIPTION_MAX_LENGTH = 2000

const tripItemTypes = ["ACTIVITY", "FOOD", "LODGING", "OTHER", "TRANSPORT"]
const initialValues: TripItemValues = { title: "", category: null, date: undefined, time: "", description: "" }

const validateInput = (input: TripItemValues, trip: TripFieldsFragment): Errors => {
  const e: Errors = {}

  if (!input.title.trim()) e.title = "Trip item name is required"
  else if (input.title.trim().length > NAME_MAX_LENGTH)
    e.title = `Trip item name can't be longer than ${NAME_MAX_LENGTH} characters`
  if (!input.category) e.category = "Pick a category"
  if (input.date) {
    const day = format(input.date, "yyyy-MM-dd")
    if (day < trip.startDate || day > trip.endDate) e.date = "Date must be within the trip"
  }
  if (input.description.trim().length > DESCRIPTION_MAX_LENGTH)
    e.description = `Description can't be longer than ${DESCRIPTION_MAX_LENGTH} characters`

  return e
}

// payload is the column heading; it's undefined for the page-level "Open" button
const toInput = (v: TripItemValues, trip: TripFieldsFragment, payload: string | undefined): CreateTripItemInput | null => {
  if (!v.title.trim() || !v.category) return null

  const dayDate =
    payload === "Unscheduled" ? null
      : payload ?? (v.date ? format(v.date, "yyyy-MM-dd") : trip.startDate)

  return {
    tripId: trip.id,
    title: v.title.trim(),
    category: v.category,
    startTime: v.time || null,
    description: v.description.trim() || null,
    dayDate,
  }
}

const TripItemDialog = ({ handle, trip }: TripItemDialogProps) => {
  const [open, setOpen] = useState(false);
  const [triggerId, setTriggerId] = useState<string | null>(null);
  const [values, setValues] = useState<TripItemValues>(initialValues)
  const [errors, setErrors] = useState<Errors>({})
  const [createTripItem, { loading, error, reset: resetMutation }] = useMutation(CREATE_TRIP_ITEM, {
    refetchQueries: ["Trip"],
    awaitRefetchQueries: true,
  })

  const set = <K extends keyof TripItemValues>(k: K, v: TripItemValues[K]) => {
    setValues(prev => ({ ...prev, [k]: v }))
  }

  const resetForm = () => {
    setValues(initialValues)
    setErrors({})
    resetMutation()
  }

  const handleOpenChange = (isOpen: boolean, eventDetails: ReactDialog.Root.ChangeEventDetails) => {
    setOpen(isOpen)
    setTriggerId(eventDetails.trigger?.id ?? null);
    if (isOpen) {
      set("date", undefined);
      setErrors({});
      resetMutation();
    }
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>, payload: string | undefined) => {
    e.preventDefault()

    const errs = validateInput(values, trip)
    setErrors(errs)
    if (Object.keys(errs).length) return

    const input = toInput(values, trip, payload)
    if (!input) return

    try {
      await createTripItem({ variables: { input } })
    } catch {
      return
    }

    resetForm()
    setOpen(false)
    setTriggerId(null)
  }

  return (
    <UI.Dialog open={open} onOpenChange={handleOpenChange} triggerId={triggerId} handle={handle}>
      {({ payload }) => {
        const selectedDate = values.date ?? parseISO(trip.startDate);
        return (
          <UI.DialogContent>
            <UI.DialogHeader>
              <UI.DialogTitle>New Trip Item {payload ? `for ${payload}` : ""}</UI.DialogTitle>
            </UI.DialogHeader>
            <form onSubmit={(e) => onSubmit(e, payload as string | undefined)}>
              <UI.FieldGroup>
                {/* Item Name */}
                <UI.Field data-invalid={!!errors.title}>
                  <UI.FieldLabel htmlFor="trip-item-name">Trip Item Name</UI.FieldLabel>
                  <UI.Input
                    id="trip-item-name"
                    placeholder="Trip Item Name"
                    maxLength={NAME_MAX_LENGTH}
                    value={values.title}
                    onChange={(e) => set("title", e.target.value)}
                  />
                  {errors.title && <UI.FieldError>{errors.title}</UI.FieldError>}
                </UI.Field>

                {/* Category */}
                <UI.Field data-invalid={!!errors.category}>
                  <UI.FieldLabel htmlFor="trip-type">Category</UI.FieldLabel>
                  <UI.Combobox
                    id="trip-type"
                    items={tripItemTypes}
                    itemToStringValue={(type: string) => type}
                    value={values.category}
                    onValueChange={t => set("category", t as CategoryType | null)}
                  >
                    <UI.ComboboxInput placeholder="Select" />
                    <UI.ComboboxContent>
                      <UI.ComboboxList>
                        {(type: string) => (
                          <UI.ComboboxItem key={type} value={type}>
                            {type}
                          </UI.ComboboxItem>
                        )}
                      </UI.ComboboxList>
                    </UI.ComboboxContent>
                  </UI.Combobox>
                  {errors.category && <UI.FieldError>{errors.category}</UI.FieldError>}
                </UI.Field>

                {/* Date picker */}
                {payload === undefined &&
                  (<UI.Field className="mx-auto w-44" data-invalid={!!errors.date}>
                    <UI.FieldLabel htmlFor="trip-item-date">Date</UI.FieldLabel>
                    <UI.Popover>
                      <UI.PopoverTrigger render={<UI.Button variant="outline" id="trip-item-date" className="justify-start font-normal">{format(selectedDate, "PPP")}</UI.Button>} />
                      <UI.PopoverContent className="w-auto p-0" align="start">
                        <UI.Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={d => set("date", d)}
                          disabled={[{ before: parseISO(trip.startDate) }, { after: parseISO(trip.endDate) }]}
                          defaultMonth={parseISO(trip.startDate)}
                        />
                      </UI.PopoverContent>
                    </UI.Popover>
                    {errors.date && <UI.FieldError>{errors.date}</UI.FieldError>}
                  </UI.Field>)
                }

                {/* Time */}
                <UI.Field className="w-32">
                  <UI.FieldLabel htmlFor="trip-item-time">Time</UI.FieldLabel>
                  <UI.Input
                    type="time"
                    id="trip-item-time"
                    step="1"
                    value={values.time}
                    onChange={(e) => set("time", e.target.value)}
                    className="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                  />
                </UI.Field>

                {/* Description */}
                <UI.Field data-invalid={!!errors.description}>
                  <UI.FieldLabel htmlFor="trip-item-description">Trip Item Description</UI.FieldLabel>
                  <UI.Textarea
                    id="trip-item-description"
                    placeholder="Description"
                    className="max-h-48"
                    maxLength={DESCRIPTION_MAX_LENGTH}
                    value={values.description}
                    onChange={(e) => set("description", e.target.value)}
                  />
                  {errors.description && <UI.FieldError>{errors.description}</UI.FieldError>}
                </UI.Field>

                {error && <UI.FieldError>{error.message}</UI.FieldError>}

                <UI.Field orientation="horizontal">
                  <UI.Button type="button" variant="outline" onClick={resetForm}>
                    Reset
                  </UI.Button>
                  <UI.Button type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Submit"}
                  </UI.Button>
                </UI.Field>
              </UI.FieldGroup>
            </form>
          </UI.DialogContent>
        );
      }}
    </UI.Dialog>
  );
};

interface TripItemValues {
  title: string;
  category: CategoryType | null;
  date: Date | undefined; // only used by the page-level "Open" button
  time: string;
  description: string;
}

type Errors = Partial<Record<"title" | "category" | "date" | "description", string>>

interface TripItemDialogProps {
  handle: ReactDialog.Handle<string>;
  trip: TripFieldsFragment;
}

export default TripItemDialog
