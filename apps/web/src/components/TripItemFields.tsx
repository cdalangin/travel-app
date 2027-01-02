import { format, parseISO } from "date-fns";

import { Button, Calendar, Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, Field, FieldError, FieldLabel, Input, Popover, PopoverContent, PopoverTrigger, Textarea } from "@/components/ui";
import type { CategoryType, TripFieldsFragment } from "../gql/graphql";
import {
  allowedDays, DESCRIPTION_MAX_LENGTH, NAME_MAX_LENGTH, type TripItemErrors, type TripItemValues,
} from "../lib/tripItemForm";
import { MAX_END_DAY_OFFSET } from "@/lib/tripItems";

const tripItemTypes = ["ACTIVITY", "FOOD", "LODGING", "OTHER", "TRANSPORT"]

const TripItemFields = ({ values, errors, set, trip, showDate, allowUnscheduled }: TripItemFieldsProps) => {
  const selectedDate = values.date ?? parseISO(trip.startDate)
  const { first, last } = allowedDays(trip, values.category)

  return (
    <>
      {/* Item Name */}
      <Field data-invalid={!!errors.title}>
        <FieldLabel htmlFor="trip-item-name">Trip Item Name</FieldLabel>
        <Input
          id="trip-item-name"
          placeholder="Trip Item Name"
          maxLength={NAME_MAX_LENGTH}
          value={values.title}
          onChange={(e) => set("title", e.target.value)}
        />
        {errors.title && <FieldError>{errors.title}</FieldError>}
      </Field>

      {/* Category */}
      <Field data-invalid={!!errors.category}>
        <FieldLabel htmlFor="trip-type">Category</FieldLabel>
        <Combobox
          id="trip-type"
          items={tripItemTypes}
          itemToStringValue={(type: string) => type}
          value={values.category}
          onValueChange={t => set("category", t as CategoryType | null)}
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
        {errors.category && <FieldError>{errors.category}</FieldError>}
      </Field>

      {/* Date picker */}
      {showDate &&
        (<Field className="mx-auto w-44" data-invalid={!!errors.date}>
          <FieldLabel htmlFor="trip-item-date">Date</FieldLabel>
          <Popover>
            <PopoverTrigger render={<Button variant="outline" id="trip-item-date" disabled={values.unscheduled} className="justify-start font-normal">{format(selectedDate, "PPP")}</Button>} />
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={d => set("date", d)}
                disabled={[{ before: parseISO(first) }, { after: parseISO(last) }]}
                defaultMonth={parseISO(trip.startDate)}
              />
            </PopoverContent>
          </Popover>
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
          {errors.date && <FieldError>{errors.date}</FieldError>}
        </Field>)
      }

      {/* Time */}
      <Field className="w-32">
        <FieldLabel htmlFor="trip-item-time">Start time</FieldLabel>
        <Input
          type="time"
          id="trip-item-time"
          step="1"
          value={values.time}
          onChange={(e) => set("time", e.target.value)}
          className="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
        />
      </Field>

      <Field className="w-32" data-invalid={!!errors.endTime}>
        <FieldLabel htmlFor="trip-item-end-time">End time</FieldLabel>
        <Input
          type="time"
          id="trip-item-end-time"
          step="1"
          value={values.endTime}
          onChange={(e) => set("endTime", e.target.value)}
          className="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
        />
        {errors.endTime && <FieldError>{errors.endTime}</FieldError>}
      </Field>

      {values.endTime && (
        <Field className="w-40">
          <FieldLabel htmlFor="trip-item-ends">Ends</FieldLabel>
          <select
            id="trip-item-ends"
            className="h-9 rounded-md border bg-background px-2 text-sm"
            value={values.endsAfter}
            onChange={(e) => set("endsAfter", Number(e.target.value))}
          >
            {Array.from({ length: MAX_END_DAY_OFFSET + 1 }, (_, days) => (
              <option key={days} value={days}>
                {days === 0 ? "Same day" : `${days} ${days === 1 ? "day" : "days"} later`}
              </option>
            ))}
          </select>
        </Field>
      )}

      <Field className="w-40" data-invalid={!!errors.cost}>
        <FieldLabel htmlFor="trip-item-cost">Cost (USD)</FieldLabel>
        <Input
          type="number"
          id="trip-item-cost"
          min="0"
          step="0.01"
          value={values.cost}
          onChange={(e) => set("cost", e.target.value)}
        />
        {errors.cost && <FieldError>{errors.cost}</FieldError>}
      </Field>

      {/* Description */}
      <Field data-invalid={!!errors.description}>
        <FieldLabel htmlFor="trip-item-description">Trip Item Description</FieldLabel>
        <Textarea
          id="trip-item-description"
          placeholder="Description"
          className="max-h-48"
          maxLength={DESCRIPTION_MAX_LENGTH}
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
        />
        {errors.description && <FieldError>{errors.description}</FieldError>}
      </Field>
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
