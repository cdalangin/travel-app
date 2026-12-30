import { useState } from 'react'
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, useDraggable, useDroppable,
  useSensor, useSensors, type DragEndEvent, type DragStartEvent,
} from '@dnd-kit/core'; // TODO: Update to @dnd-kit/react once it reaches 1.0
import { eachDayOfInterval, format, parseISO } from 'date-fns'
import type { TripItemFieldsFragment } from '../gql/graphql'
import { DialogTrigger, Button, FieldError } from "@/components/ui"
import { Dialog as ReactDialog } from "@base-ui/react/dialog";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, DragDropVerticalIcon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { useUpdateTripItem } from "../lib/tripItemActions";

const UNSCHEDULED = "Unscheduled"

const byTimeThenPosition = (a: TripItemFieldsFragment, b: TripItemFieldsFragment) => {
  if (a.startTime === b.startTime) return a.position - b.position
  if (!a.startTime) return 1
  if (!b.startTime) return -1
  return a.startTime.localeCompare(b.startTime)
}

const TripItemSection = ({
  tripItems,
  start,
  end,
  triggerHandler,
  editHandler,
  deleteHandler,
}: TripItemSectionProps) => {
  const days = eachDayOfInterval({
    start: parseISO(start),
    end: parseISO(end),
  }).map((d) => format(d, "yyyy-MM-dd"));
  const dayKeys = new Set(days);

  const [draggedItem, setDraggedItem] = useState<TripItemFieldsFragment | null>(null);
  const [updateTripItem, { error, reset }] = useUpdateTripItem();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  );

  const onDragStart = ({ active }: DragStartEvent) => {
    reset();
    setDraggedItem(tripItems.find((item) => item.id === active.id) ?? null);
  };

  const onDragEnd = async ({ over }: DragEndEvent) => {
    const item = draggedItem;
    setDraggedItem(null);
    if (!item || !over) return;

    const dayDate = over.id === UNSCHEDULED ? null : String(over.id);
    if (dayDate === (item.dayDate ?? null)) return;

    const { title, category, startTime, description } = item;
    const position = 1 + Math.max(-1, ...tripItems
      .filter((other) => (other.dayDate ?? null) === dayDate)
      .map((other) => other.position));

    try {
      await updateTripItem({
        variables: { id: item.id, input: { title, category, startTime, description, dayDate } },
        optimisticResponse: { updateTripItem: { ...item, dayDate, position } },
      });
    } catch {
      return;
    }
  };

  // Items with no day, or a day outside the trip's range, stay in the plan column.
  const unscheduled = tripItems
    .filter((item) => !item.dayDate || !dayKeys.has(item.dayDate))
    .sort(byTimeThenPosition);

  return (
    <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}
      onDragCancel={() => setDraggedItem(null)}>
      {error && <FieldError>{error.message}</FieldError>}
      <section className="flex gap-2 overflow-x-auto p-4">
        <ItemColumn heading={UNSCHEDULED} items={unscheduled} triggerHandler={triggerHandler}
          editHandler={editHandler} deleteHandler={deleteHandler} />
        {days.map((day) => (
          <ItemColumn
            key={day}
            heading={format(parseISO(day), "yyyy-MM-dd")}
            items={tripItems
              .filter((item) => item.dayDate === day)
              .sort(byTimeThenPosition)}
            triggerHandler={triggerHandler}
            editHandler={editHandler}
            deleteHandler={deleteHandler}
          />
        ))}
      </section>
      <DragOverlay dropAnimation={null}>
        {draggedItem && (
          <div className="cursor-grabbing rounded-md border bg-background px-3 py-2 shadow-lg">
            {draggedItem.title} ({draggedItem.category})
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
};

const ItemColumn = ({ heading, items, triggerHandler, editHandler, deleteHandler }: ItemColumnProps) => {
  const { setNodeRef, isOver } = useDroppable({ id: heading })

  return (
    <section ref={setNodeRef} className={`w-80 shrink-0 rounded-md bg-neutral-100 ${isOver ? "bg-muted" : ""}`}>
      <h3 className="">{heading}</h3>
      {items.length === 0 ? (
        <>
          <p>No items yet</p>
        </>
      ) : (
        <ul>
          {items.map((item) => (
            <Item key={item.id} item={item} editHandler={editHandler} deleteHandler={deleteHandler} />
          ))}
        </ul>
      )}
      <DialogTrigger id={`trigger-${heading}`} handle={triggerHandler} payload={heading} render={<Button variant="secondary">Add New</Button>} />
    </section>
  );
}

const Item = ({ item, editHandler, deleteHandler }: ItemProps) => {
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

interface TripItemSectionProps {
  tripItems: TripItemFieldsFragment[];
  start: string; // yyyy-MM-dd
  end: string;
  triggerHandler: ReactDialog.Handle<string>;
  editHandler: ReactDialog.Handle<TripItemFieldsFragment>;
  deleteHandler: ReactDialog.Handle<TripItemFieldsFragment>;
}

interface ItemColumnProps {
  heading: string;
  items: TripItemFieldsFragment[];
  triggerHandler: ReactDialog.Handle<string>;
  editHandler: ReactDialog.Handle<TripItemFieldsFragment>;
  deleteHandler: ReactDialog.Handle<TripItemFieldsFragment>;
}

interface ItemProps {
  item: TripItemFieldsFragment;
  editHandler: ReactDialog.Handle<TripItemFieldsFragment>;
  deleteHandler: ReactDialog.Handle<TripItemFieldsFragment>;
}

export default TripItemSection