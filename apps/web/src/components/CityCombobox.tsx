import { useEffect, useState } from "react"
import { useQuery } from "@apollo/client/react"

import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui"
import { graphql } from "../gql"
import type { CityValue } from "@/lib/destinations"
import ErrorAlert from "./ErrorAlert"

const CITY_SEARCH = graphql(`
  query CitySearch($query: String!) {
    citySearch(query: $query) { placeId city country }
  }
`)

const DEBOUNCE_MS = 300

const toLabel = (city: CityValue) => `${city.city}, ${city.country}`

const CityCombobox = ({ id, label, value, onChange }: CityComboboxProps) => {
  const [text, setText] = useState(value ? toLabel(value) : "")
  const [query, setQuery] = useState("")

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [text])

  const isSelection = !!value && query === toLabel(value)
  const skip = query.length < 2 || isSelection
  const { data, loading, error } = useQuery(CITY_SEARCH, { variables: { query }, skip })
  const results = skip ? [] : data?.citySearch ?? []

  return (
    <>
      <Combobox
        items={results}
        filter={null}
        value={value}
        inputValue={text}
        onInputValueChange={setText}
        onValueChange={(city: CityValue | null) => onChange(city)}
        itemToStringLabel={toLabel}
        isItemEqualToValue={(a: CityValue, b: CityValue) => a.placeId === b.placeId}
      >
        <ComboboxInput id={id} aria-label={label} placeholder="Search for a city" showTrigger={false} />
        <ComboboxContent>
          {!skip && !error && results.length === 0 && (
            <p className="p-2 text-sm">{loading ? "Searching..." : "No cities found"}</p>
          )}
          <ComboboxList>
            {(city: CityValue) => (
              <ComboboxItem key={city.placeId} value={city}>
                {toLabel(city)}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {error && <ErrorAlert message={error.message} />}
    </>
  )
}

interface CityComboboxProps {
  id: string;
  label: string;
  value: CityValue | null;
  onChange: (city: CityValue | null) => void;
}

export default CityCombobox
