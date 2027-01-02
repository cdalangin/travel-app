import { useState } from "react";
import { Dialog as ReactDialog } from "@base-ui/react/dialog";
import { format } from "date-fns";

import { Button, Dialog, DialogContent, DialogHeader, DialogTitle, Field, FieldGroup } from "@/components/ui";
import { useCreateTripItem } from "@/lib/tripItemActions";
import type { CreateTripItemInput, TripFieldsFragment } from "../gql/graphql";
import { toItemDetails, validateTripItem, type TripItemErrors, type TripItemValues } from "@/lib/tripItemForm";
import TripItemFields from "./TripItemFields";
import ErrorAlert from "./ErrorAlert"

const initialValues: TripItemValues = {
  title: "", category: null, date: undefined, unscheduled: false, time: "", description: "",
  endTime: "", endsAfter: 0, cost: ""
}

const toInput = (v: TripItemValues, trip: TripFieldsFragment, payload: string | undefined): CreateTripItemInput | null => {
  const dayDate =
    payload === "Unscheduled" ? null
      : payload ?? (v.date ? format(v.date, "yyyy-MM-dd") : trip.startDate)

  const details = toItemDetails(v, dayDate)
  return details && { tripId: trip.id, ...details }
}

const TripItemDialog = ({ handle, trip }: TripItemDialogProps) => {
  const [open, setOpen] = useState(false);
  const [triggerId, setTriggerId] = useState<string | null>(null);
  const [values, setValues] = useState<TripItemValues>(initialValues)
  const [errors, setErrors] = useState<TripItemErrors>({})
  const [createTripItem, { loading, error, reset: resetMutation }] = useCreateTripItem()

  const set = <K extends keyof TripItemValues>(k: K, v: TripItemValues[K]) => {
    setValues(prev => ({ ...prev, [k]: v }))
  }

  const resetForm = () => {
    setValues(initialValues)
    setErrors({})
    resetMutation()
  }

  const handleOpenChange = (isOpen: boolean, eventDetails: ReactDialog.Root.ChangeEventDetails) => {
    setOpen(isOpen)
    setTriggerId(eventDetails.trigger?.id ?? null);
    if (isOpen) {
      set("date", undefined);
      setErrors({});
      resetMutation();
    }
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>, payload: string | undefined) => {
    e.preventDefault()

    const errs = validateTripItem(values, trip)
    setErrors(errs)
    if (Object.keys(errs).length) return

    const input = toInput(values, trip, payload)
    if (!input) return

    try {
      await createTripItem({ variables: { input } })
    } catch {
      return
    }

    resetForm()
    setOpen(false)
    setTriggerId(null)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange} triggerId={triggerId} handle={handle}>
      {({ payload }) => {
        return (
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>New Trip Item {payload ? `for ${payload}` : ""}</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => onSubmit(e, payload as string | undefined)}>
              <FieldGroup>
                <TripItemFields
                  values={values}
                  errors={errors}
                  set={set}
                  trip={trip}
                  showDate={payload === undefined}
                />

                {error && <ErrorAlert message={error.message} />}

                <Field orientation="horizontal">
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Reset
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Submit"}
                  </Button>
                </Field>
              </FieldGroup>
            </form>
          </DialogContent>
        );
      }}
    </Dialog>
  );
};

interface TripItemDialogProps {
  handle: ReactDialog.Handle<string>;
  trip: TripFieldsFragment;
}

export default TripItemDialog
