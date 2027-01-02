import { useDraggable } from '@dnd-kit/core'
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, DragDropVerticalIcon, PencilEdit02Icon } from "@hugeicons/core-free-icons";

import { DialogTrigger, Button } from "@/components/ui"
import type { TripItemFieldsFragment } from '../gql/graphql'
import { formatTimeRange, type TripItemDialogHandlers } from "@/lib/tripItems";
import { formatPrice } from "@/lib/utils";

const TripItemCard = ({ item, outsideTrip, editHandler, deleteHandler }: TripItemCardProps) => {
  const editable = item.category !== "TRANSPORT"
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({ id: item.id, disabled: !editable })

  const time = formatTimeRange(item)
  const details = [time, item.cost != null && formatPrice(item.cost, "USD")].filter(Boolean).join(" · ")

  const outline = outsideTrip ? "m-1 rounded-md border border-dashed border-foreground/30 px-3 py-2 text-muted-foreground" : ""

  return (
    <li ref={setNodeRef} className={`flex items-center gap-1 ${outline} ${isDragging ? "opacity-40" : ""}`}>
      {editable && (
        <Button ref={setActivatorNodeRef} {...attributes} {...listeners} variant="ghost" size="icon-sm"
          className="cursor-grab touch-none" aria-label={`Move ${item.title}`}>
          <HugeiconsIcon icon={DragDropVerticalIcon} />
        </Button>
      )}
      <span className="min-w-0 flex-1 break-words">
        {item.title} ({item.category})
        {details && <span className="block text-xs text-muted-foreground">{details}</span>}
      </span>
      {editable && (
        <DialogTrigger handle={editHandler} payload={item}
          render={<Button variant="ghost" size="icon-sm" aria-label={`Edit ${item.title}`}><HugeiconsIcon icon={PencilEdit02Icon} /></Button>} />
      )}
      <DialogTrigger handle={deleteHandler} payload={item}
        render={<Button variant="ghost" size="icon-sm" aria-label={`Delete ${item.title}`}><HugeiconsIcon icon={Delete02Icon} /></Button>} />
    </li>
  )
}

interface TripItemCardProps extends TripItemDialogHandlers {
  item: TripItemFieldsFragment;
  outsideTrip: boolean;
}

export default TripItemCard
