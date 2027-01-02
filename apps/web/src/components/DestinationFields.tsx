import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowUp01Icon, Delete02Icon } from "@hugeicons/core-free-icons"

import { Button, Field, FieldError, FieldLabel, Input } from "@/components/ui"
import { newDestination, resolveDates, type DestinationValue } from "../lib/destinations"
import CityCombobox from "./CityCombobox"

const MAX_DESTINATIONS = 10

const DestinationFields = ({ destinations, start, end, error, onChange }: DestinationFieldsProps) => {
  const multiple = destinations.length > 1
  const resolved = resolveDates(destinations, start, end)

  const update = (index: number, changes: Partial<DestinationValue>) =>
    onChange(destinations.map((d, i) => (i === index ? { ...d, ...changes } : d)))

  const move = (index: number, by: number) => {
    const reordered = [...destinations]
    const [moved] = reordered.splice(index, 1)
    reordered.splice(index + by, 0, moved!)
    onChange(reordered)
  }

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={`${destinations[0]?.key}-city`}>Destinations</FieldLabel>
      <ol className="flex flex-col gap-3">
        {destinations.map((destination, index) => {
          const number = index + 1
          return (
            <li key={destination.key} className="flex flex-col gap-1">
              <CityCombobox
                id={`${destination.key}-city`}
                label={`City ${number}`}
                value={destination.city}
                onChange={(city) => update(index, { city })}
              />
              {multiple && (
                <>
                  <div className="flex items-center gap-1">
                    <Input type="date" aria-label={`Arrival for city ${number}`} min={start} max={end}
                      value={resolved[index]!.arrival} onChange={(e) => update(index, { arrival: e.target.value })} />
                    <Input type="date" aria-label={`Departure for city ${number}`} min={start} max={end}
                      value={resolved[index]!.departure} onChange={(e) => update(index, { departure: e.target.value })} />
                  </div>
                  <div className="flex justify-end gap-1">
                    <Button type="button" variant="ghost" size="icon-sm" aria-label={`Move city ${number} up`}
                      disabled={index === 0} onClick={() => move(index, -1)}>
                      <HugeiconsIcon icon={ArrowUp01Icon} />
                    </Button>
                    <Button type="button" variant="ghost" size="icon-sm" aria-label={`Move city ${number} down`}
                      disabled={index === destinations.length - 1} onClick={() => move(index, 1)}>
                      <HugeiconsIcon icon={ArrowDown01Icon} />
                    </Button>
                    <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove city ${number}`}
                      onClick={() => onChange(destinations.filter((_, i) => i !== index))}>
                      <HugeiconsIcon icon={Delete02Icon} />
                    </Button>
                  </div>
                </>
              )}
            </li>
          )
        })}
      </ol>
      {destinations.length < MAX_DESTINATIONS && (
        <Button type="button" variant="outline" onClick={() => onChange([...destinations, newDestination()])}>
          Add city
        </Button>
      )}
      <p className="text-xs text-muted-foreground">
        Powered by <a href="https://www.geoapify.com/">Geoapify</a>, © OpenStreetMap contributors
      </p>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}

interface DestinationFieldsProps {
  destinations: DestinationValue[];
  start: string;
  end: string;
  error?: string;
  onChange: (destinations: DestinationValue[]) => void;
}

export default DestinationFields
