import { useState } from "react";
import { Dialog as ReactDialog } from "@base-ui/react/dialog";

import { Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui";
import type { TripItemFieldsFragment } from "../gql/graphql";
import { useDeleteTripItem } from "@/lib/tripItemActions";
import ErrorAlert from "./ErrorAlert"

const DeleteTripItemDialog = ({ handle, tripId }: DeleteTripItemDialogProps) => {
  const [deleteTripItem] = useDeleteTripItem(tripId)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onDelete = async (item: TripItemFieldsFragment) => {
    setErrorMessage(null)
    handle.close()

    try {
      await deleteTripItem({
        variables: { id: item.id },
        optimisticResponse: { deleteTripItem: item.id },
      })
    } catch (e) {
      setErrorMessage(`Couldn't delete ${item.title}: ${e instanceof Error ? e.message : "unknown error"}`)
    }
  }

  return (
    <>
      {errorMessage && <ErrorAlert message={errorMessage} />}
      <Dialog handle={handle}>
        {({ payload }) => {
          const item = payload as TripItemFieldsFragment | undefined
          return (
            <DialogContent>
              {item && (
                <>
                  <DialogHeader>
                    <DialogTitle>Delete {item.title}?</DialogTitle>
                    <DialogDescription>
                      This removes the item from your itinerary. This can't be undone.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose render={<Button variant="outline">Cancel</Button>} />
                    <Button variant="destructive" onClick={() => onDelete(item)}>
                      Delete
                    </Button>
                  </DialogFooter>
                </>
              )}
            </DialogContent>
          )
        }}
      </Dialog>
    </>
  )
}

interface DeleteTripItemDialogProps {
  handle: ReactDialog.Handle<TripItemFieldsFragment>;
  tripId: string;
}

export default DeleteTripItemDialog
