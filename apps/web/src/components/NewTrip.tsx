import { useState } from "react"
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, Input, Button, Field, FieldGroup, FieldLabel, Calendar, Popover, PopoverContent, PopoverTrigger } from "@/components/ui"
import { format } from "date-fns"
import type { TripType } from '../gql/graphql';
 
const tripTypes = ["FRIENDS", "FAMILY", "SOLO", "WORK", "COUPLE", "OTHER"]

type NewTripValues = {
  title: string;
  type: TripType | undefined;
  startDate: Date | undefined;
  endDate: Date | undefined;
  budget?: string;
}

const initial = { title: "", type: undefined, startDate: undefined, endDate: undefined, budget: "" }
 
export default function NewTrip() {
  const [values, setValues] = useState<NewTripValues>(initial)
  
  const set = <K extends keyof NewTripValues>(k: K, v: NewTripValues[K]) => {
    setValues(prev => ({ ...prev, [k]: v }))
  }
    
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    console.log(values)
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="trip-name">Trip Name</FieldLabel>
          <Input id="trip-name" placeholder="Trip Name" value={values.title} onChange={e => set("title", e.target.value)} />
        </Field>

        <Field>
          <FieldLabel htmlFor="trip-type">Trip Type</FieldLabel>
          <Combobox
            id="trip-type"
            items={tripTypes}
            itemToStringValue={(type: string) => type}
            value={values.type}
            onValueChange={v => set("type", v)}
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
        </Field>

        <Field className="mx-auto w-44">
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
        </Field>   

        <Field className="mx-auto w-44">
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
        </Field>   

        <Field>
          <FieldLabel htmlFor="budget">Budget</FieldLabel>
          <Input id="budget" type="number" placeholder="Set budget" value={values.budget} onChange={e => set("budget", e.target.value)}/>
        </Field>
        
        <Field orientation="horizontal">
          <Button type="reset" variant="outline">
            Reset
          </Button>
          <Button type="submit">Submit</Button>
        </Field> 
      </FieldGroup>
    </form>
  )
}
