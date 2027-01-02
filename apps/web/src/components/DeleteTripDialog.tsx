import { useNavigate } from "react-router-dom";
import { Dialog as ReactDialog } from "@base-ui/react/dialog";

import { Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui"
import type { TripFieldsFragment } from '../gql/graphql';
import { useDeleteTrip } from '@/lib/tripActions';
import ErrorAlert from "./ErrorAlert"

const DeleteTripDialog = ({ triggerHandler, trip }: DeleteTripDialogProps) => {
  const [deleteTrip, { loading, error, reset }] = useDeleteTrip()
  const navigate = useNavigate()
  const itemCount = trip.items.length

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) reset()
  }

  const onDelete = async () => {
    try {
      await deleteTrip({ variables: { id: trip.id } })
    } catch {
      return
    }

    triggerHandler.close()
    navigate("/")
  }

  return (
    <Dialog handle={triggerHandler} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete {trip.title}?</DialogTitle>
          <DialogDescription>
            This deletes the trip
            {itemCount > 0 && ` and its ${itemCount} itinerary ${itemCount === 1 ? "item" : "items"}`}
            . This can't be undone.
          </DialogDescription>
        </DialogHeader>
        {error && <ErrorAlert message={error.message} />}
        <DialogFooter>
          <DialogClose render={<Button variant="outline">Cancel</Button>} />
          <Button variant="destructive" onClick={onDelete} disabled={loading}>
            {loading ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface DeleteTripDialogProps {
  triggerHandler: ReactDialog.Handle<string>
  trip: TripFieldsFragment
}

export default DeleteTripDialog
