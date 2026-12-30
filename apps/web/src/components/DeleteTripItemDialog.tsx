import { Dialog as ReactDialog } from "@base-ui/react/dialog";

import * as UI from "@/components/ui";
import type { TripItemFieldsFragment } from "../gql/graphql";
import { useDeleteTripItem } from "../lib/tripItemActions";

const Confirmation = ({ item, onDeleted }: ConfirmationProps) => {
  const [deleteTripItem, { loading, error }] = useDeleteTripItem()

  const onDelete = async () => {
    try {
      await deleteTripItem({ variables: { id: item.id } })
    } catch {
      return
    }

    onDeleted()
  }

  return (
    <>
      <UI.DialogHeader>
        <UI.DialogTitle>Delete {item.title}?</UI.DialogTitle>
        <UI.DialogDescription>
          This removes the item from your itinerary. This can't be undone.
        </UI.DialogDescription>
      </UI.DialogHeader>
      {error && <UI.FieldError>{error.message}</UI.FieldError>}
      <UI.DialogFooter>
        <UI.DialogClose render={<UI.Button variant="outline">Cancel</UI.Button>} />
        <UI.Button variant="destructive" onClick={onDelete} disabled={loading}>
          {loading ? "Deleting..." : "Delete"}
        </UI.Button>
      </UI.DialogFooter>
    </>
  )
}

const DeleteTripItemDialog = ({ handle }: DeleteTripItemDialogProps) => (
  <UI.Dialog handle={handle}>
    {({ payload }) => {
      const item = payload as TripItemFieldsFragment | undefined
      return (
        <UI.DialogContent>
          {item && <Confirmation key={item.id} item={item} onDeleted={() => handle.close()} />}
        </UI.DialogContent>
      )
    }}
  </UI.Dialog>
)

interface ConfirmationProps {
  item: TripItemFieldsFragment;
  onDeleted: () => void;
}

interface DeleteTripItemDialogProps {
  handle: ReactDialog.Handle<TripItemFieldsFragment>;
}

export default DeleteTripItemDialog
