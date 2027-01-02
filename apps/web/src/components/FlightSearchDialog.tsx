import { useState } from "react"
import { Dialog as ReactDialog } from "@base-ui/react/dialog"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui"
import type { TripFieldsFragment } from "../gql/graphql"
import FlightSearch, { type FlightSearchState } from "./FlightSearch"

const FlightSearchDialog = ({ triggerHandler, trip }: FlightSearchDialogProps) => {
  const [search, setSearch] = useState<FlightSearchState>({
    form: { origin: "", destination: "", date: trip.startDate, travelers: "1" },
    searched: null,
  })

  return (
    <Dialog handle={triggerHandler}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Find flights</DialogTitle>
        </DialogHeader>
        <FlightSearch trip={trip} state={search} onChange={setSearch} />
      </DialogContent>
    </Dialog>
  )
}

interface FlightSearchDialogProps {
  triggerHandler: ReactDialog.Handle<string>
  trip: TripFieldsFragment
}

export default FlightSearchDialog
