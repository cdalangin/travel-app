import { useDraggable } from '@dnd-kit/core'
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, DragDropVerticalIcon, PencilEdit02Icon } from "@hugeicons/core-free-icons";

import { DialogTrigger, Button } from "@/components/ui"
import type { TripItemFieldsFragment } from '../gql/graphql'
import type { TripItemDialogHandlers } from "../lib/tripItems";

const TripItemCard = ({ item, editHandler, deleteHandler }: TripItemCardProps) => {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({ id: item.id })

  return (
    <li ref={setNodeRef} className={`flex items-center gap-1 ${isDragging ? "opacity-40" : ""}`}>
      <Button ref={setActivatorNodeRef} {...attributes} {...listeners} variant="ghost" size="icon-sm"
        className="cursor-grab touch-none" aria-label={`Move ${item.title}`}>
        <HugeiconsIcon icon={DragDropVerticalIcon} />
      </Button>
      <span className="min-w-0 flex-1 break-words">
        {item.title} ({item.category})
      </span>
      <DialogTrigger handle={editHandler} payload={item}
        render={<Button variant="ghost" size="icon-sm" aria-label={`Edit ${item.title}`}><HugeiconsIcon icon={PencilEdit02Icon} /></Button>} />
      <DialogTrigger handle={deleteHandler} payload={item}
        render={<Button variant="ghost" size="icon-sm" aria-label={`Delete ${item.title}`}><HugeiconsIcon icon={Delete02Icon} /></Button>} />
    </li>
  )
}

interface TripItemCardProps extends TripItemDialogHandlers {
  item: TripItemFieldsFragment;
}

export default TripItemCard
