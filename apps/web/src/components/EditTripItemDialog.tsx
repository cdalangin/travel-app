import { useState } from "react";
import { Dialog as ReactDialog } from "@base-ui/react/dialog";
import { format, parseISO } from "date-fns";

import * as UI from "@/components/ui";
import type { TripFieldsFragment, TripItemFieldsFragment } from "../gql/graphql";
import { useUpdateTripItem } from "../lib/tripItemActions";
import { toItemDetails, validateTripItem, type TripItemErrors, type TripItemValues } from "../lib/tripItemForm";
import TripItemFields from "./TripItemFields";

const fromItem = (item: TripItemFieldsFragment): TripItemValues => ({
  title: item.title,
  category: item.category,
  date: item.dayDate ? parseISO(item.dayDate) : undefined,
  unscheduled: !item.dayDate,
  time: item.startTime ?? "",
  description: item.description ?? "",
})

const EditForm = ({ item, trip, onSaved }: EditFormProps) => {
  const [values, setValues] = useState<TripItemValues>(() => fromItem(item))
  const [errors, setErrors] = useState<TripItemErrors>({})
  const [updateTripItem, { loading, error, reset: resetMutation }] = useUpdateTripItem()

  const set = <K extends keyof TripItemValues>(k: K, v: TripItemValues[K]) => {
    setValues(prev => ({ ...prev, [k]: v }))
  }

  const resetForm = () => {
    setValues(fromItem(item))
    setErrors({})
    resetMutation()
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const errs = validateTripItem(values, trip)
    setErrors(errs)
    if (Object.keys(errs).length) return

    const dayDate = values.unscheduled
      ? null
      : values.date ? format(values.date, "yyyy-MM-dd") : trip.startDate
    const input = toItemDetails(values, dayDate)
    if (!input) return

    try {
      await updateTripItem({ variables: { id: item.id, input } })
    } catch {
      return
    }

    onSaved()
  }

  return (
    <form onSubmit={onSubmit}>
      <UI.FieldGroup>
        <TripItemFields values={values} errors={errors} set={set} trip={trip} showDate allowUnscheduled />

        {error && <UI.FieldError>{error.message}</UI.FieldError>}

        <UI.Field orientation="horizontal">
          <UI.Button type="button" variant="outline" onClick={resetForm}>
            Reset
          </UI.Button>
          <UI.Button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save"}
          </UI.Button>
        </UI.Field>
      </UI.FieldGroup>
    </form>
  )
}

const EditTripItemDialog = ({ handle, trip }: EditTripItemDialogProps) => (
  <UI.Dialog handle={handle}>
    {({ payload }) => {
      const item = payload as TripItemFieldsFragment | undefined
      return (
        <UI.DialogContent>
          <UI.DialogHeader>
            <UI.DialogTitle>Edit Trip Item</UI.DialogTitle>
          </UI.DialogHeader>
          {item && <EditForm key={item.id} item={item} trip={trip} onSaved={() => handle.close()} />}
        </UI.DialogContent>
      )
    }}
  </UI.Dialog>
)

interface EditFormProps {
  item: TripItemFieldsFragment;
  trip: TripFieldsFragment;
  onSaved: () => void;
}

interface EditTripItemDialogProps {
  handle: ReactDialog.Handle<TripItemFieldsFragment>;
  trip: TripFieldsFragment;
}

export default EditTripItemDialog
