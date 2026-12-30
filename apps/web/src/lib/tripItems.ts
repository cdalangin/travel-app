import { Dialog as ReactDialog } from "@base-ui/react/dialog";

import type { TripItemFieldsFragment } from '../gql/graphql'

export const UNSCHEDULED = "Unscheduled"

export const byTimeThenPosition = (a: TripItemFieldsFragment, b: TripItemFieldsFragment) => {
  if (a.startTime === b.startTime) return a.position - b.position
  if (!a.startTime) return 1
  if (!b.startTime) return -1
  return a.startTime.localeCompare(b.startTime)
}

export interface TripItemDialogHandlers {
  editHandler: ReactDialog.Handle<TripItemFieldsFragment>;
  deleteHandler: ReactDialog.Handle<TripItemFieldsFragment>;
}
