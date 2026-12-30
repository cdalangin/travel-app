import { useState } from "react";
import { Dialog as ReactDialog } from "@base-ui/react/dialog";

import * as UI from "@/components/ui";
import type { TripItemFieldsFragment } from "../gql/graphql";
import { useDeleteTripItem } from "../lib/tripItemActions";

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
      {errorMessage && <UI.FieldError>{errorMessage}</UI.FieldError>}
      <UI.Dialog handle={handle}>
        {({ payload }) => {
          const item = payload as TripItemFieldsFragment | undefined
          return (
            <UI.DialogContent>
              {item && (
                <>
                  <UI.DialogHeader>
                    <UI.DialogTitle>Delete {item.title}?</UI.DialogTitle>
                    <UI.DialogDescription>
                      This removes the item from your itinerary. This can't be undone.
                    </UI.DialogDescription>
                  </UI.DialogHeader>
                  <UI.DialogFooter>
                    <UI.DialogClose render={<UI.Button variant="outline">Cancel</UI.Button>} />
                    <UI.Button variant="destructive" onClick={() => onDelete(item)}>
                      Delete
                    </UI.Button>
                  </UI.DialogFooter>
                </>
              )}
            </UI.DialogContent>
          )
        }}
      </UI.Dialog>
    </>
  )
}

interface DeleteTripItemDialogProps {
  handle: ReactDialog.Handle<TripItemFieldsFragment>;
  tripId: string;
}

export default DeleteTripItemDialog
