import { useState } from "react"
import { Dialog as ReactDialog } from "@base-ui/react/dialog"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui"
import type { TripFieldsFragment } from "../gql/graphql"
import HotelSearch, { type HotelSearchState } from "./HotelSearch"

const initialSearch: HotelSearchState = { guests: "2", searched: null }

const HotelSearchDialog = ({ triggerHandler, trip }: HotelSearchDialogProps) => {
  const [searches, setSearches] = useState<Record<string, HotelSearchState>>({})

  return (
    <Dialog handle={triggerHandler}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Find accommodation</DialogTitle>
        </DialogHeader>
        {trip.destinations.map((destination) => {
          const key = `${destination.id}-${destination.arrivalDate}-${destination.departureDate}`
          return (
            <HotelSearch
              key={key}
              trip={trip}
              destination={destination}
              state={searches[key] ?? initialSearch}
              onChange={(state) => setSearches((current) => ({ ...current, [key]: state }))}
            />
          )
        })}
      </DialogContent>
    </Dialog>
  )
}

interface HotelSearchDialogProps {
  triggerHandler: ReactDialog.Handle<string>
  trip: TripFieldsFragment
}

export default HotelSearchDialog
