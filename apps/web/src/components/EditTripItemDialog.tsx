import { useState } from "react";
import { Dialog as ReactDialog } from "@base-ui/react/dialog";
import { format, parseISO } from "date-fns";

import { Button, Dialog, DialogContent, DialogHeader, DialogTitle, Field, FieldGroup } from "@/components/ui";
import type { TripFieldsFragment, TripItemFieldsFragment } from "../gql/graphql";
import { useUpdateTripItem } from "../lib/tripItemActions";
import { toItemDetails, validateTripItem, type TripItemErrors, type TripItemValues } from "@/lib/tripItemForm";
import TripItemFields from "./TripItemFields";
import { endDayOffset } from "@/lib/tripItems";
import ErrorAlert from "./ErrorAlert"

const fromItem = (item: TripItemFieldsFragment): TripItemValues => ({
  title: item.title,
  category: item.category,
  date: item.dayDate ? parseISO(item.dayDate) : undefined,
  unscheduled: !item.dayDate,
  time: item.startTime ?? "",
  description: item.description ?? "",
  endTime: item.endTime ?? "",
  endsAfter: endDayOffset(item),
  cost: item.cost?.toString() ?? "",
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
      <FieldGroup>
        <TripItemFields values={values} errors={errors} set={set} trip={trip} showDate allowUnscheduled />

        {error && <ErrorAlert message={error.message} />}

        <Field orientation="horizontal">
          <Button type="button" variant="outline" onClick={resetForm}>
            Reset
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

const EditTripItemDialog = ({ handle, trip }: EditTripItemDialogProps) => (
  <Dialog handle={handle}>
    {({ payload }) => {
      const item = payload as TripItemFieldsFragment | undefined
      return (
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Trip Item</DialogTitle>
          </DialogHeader>
          {item && <EditForm key={item.id} item={item} trip={trip} onSaved={() => handle.close()} />}
        </DialogContent>
      )
    }}
  </Dialog>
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
