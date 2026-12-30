import { format, parseISO } from "date-fns";

import * as UI from "@/components/ui";
import type { CategoryType, TripFieldsFragment } from "../gql/graphql";
import {
  DESCRIPTION_MAX_LENGTH, NAME_MAX_LENGTH, type TripItemErrors, type TripItemValues,
} from "../lib/tripItemForm";

const tripItemTypes = ["ACTIVITY", "FOOD", "LODGING", "OTHER", "TRANSPORT"]

const TripItemFields = ({ values, errors, set, trip, showDate, allowUnscheduled }: TripItemFieldsProps) => {
  const selectedDate = values.date ?? parseISO(trip.startDate)

  return (
    <>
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
      {showDate &&
        (<UI.Field className="mx-auto w-44" data-invalid={!!errors.date}>
          <UI.FieldLabel htmlFor="trip-item-date">Date</UI.FieldLabel>
          <UI.Popover>
            <UI.PopoverTrigger render={<UI.Button variant="outline" id="trip-item-date" disabled={values.unscheduled} className="justify-start font-normal">{format(selectedDate, "PPP")}</UI.Button>} />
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
          {allowUnscheduled && (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={values.unscheduled}
                onChange={(e) => set("unscheduled", e.target.checked)}
              />
              Unscheduled
            </label>
          )}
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
    </>
  )
}

interface TripItemFieldsProps {
  values: TripItemValues;
  errors: TripItemErrors;
  set: <K extends keyof TripItemValues>(k: K, v: TripItemValues[K]) => void;
  trip: TripFieldsFragment;
  showDate: boolean;
  allowUnscheduled?: boolean;
}

export default TripItemFields
