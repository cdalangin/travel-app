import { useState } from 'react'
import {
  KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent, type DragStartEvent,
} from '@dnd-kit/core'

import type { TripItemFieldsFragment } from '../gql/graphql'
import { useUpdateTripItem } from "./tripItemActions";
import { endDayOffset, shiftDay, UNSCHEDULED } from "./tripItems";

export const useTripItemDrag = (tripItems: TripItemFieldsFragment[]) => {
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

  const onDragCancel = () => setDraggedItem(null);

  const onDragEnd = async ({ over }: DragEndEvent) => {
    const item = draggedItem;
    setDraggedItem(null);
    if (!item || !over) return;

    const dayDate = over.id === UNSCHEDULED ? null : String(over.id);
    if (dayDate === (item.dayDate ?? null)) return;

    const { title, category, startTime, description, endTime, cost } = item;
    const endDate = dayDate && item.endDate ? shiftDay(dayDate, endDayOffset(item)) : null;
    const position = 1 + Math.max(-1, ...tripItems
      .filter((other) => (other.dayDate ?? null) === dayDate)
      .map((other) => other.position));

    try {
      await updateTripItem({
        variables: { id: item.id, input: { title, category, startTime, description, dayDate, endTime, endDate, cost } },
        optimisticResponse: { updateTripItem: { ...item, dayDate, endDate, position } },
      });
    } catch {
      return;
    }
  };

  return { draggedItem, error, contextProps: { sensors, onDragStart, onDragEnd, onDragCancel } };
};