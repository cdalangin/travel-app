import { DndContext, DragOverlay } from '@dnd-kit/core'; // TODO: Update to @dnd-kit/react once it reaches 1.0
import { eachDayOfInterval, format, parseISO } from 'date-fns'
import { Dialog as ReactDialog } from "@base-ui/react/dialog";

import type { TripItemFieldsFragment } from '../gql/graphql'
import { byTimeThenPosition, shiftDay, TRANSPORT_MARGIN_DAYS, UNSCHEDULED, type TripItemDialogHandlers } from "@/lib/tripItems";
import { useTripItemDrag } from "@/lib/useTripItemDrag";
import TripItemColumn from "./TripItemColumn";
import ErrorAlert from "./ErrorAlert"

const TripItemSection = ({ tripItems, start, end, ...handlers }: TripItemSectionProps) => {
  const { draggedItem, error, contextProps } = useTripItemDrag(tripItems);

  const tripDays = eachDayOfInterval({
    start: parseISO(start),
    end: parseISO(end),
  }).map((d) => format(d, "yyyy-MM-dd"));
  const firstAllowed = shiftDay(start, -TRANSPORT_MARGIN_DAYS);
  const lastAllowed = shiftDay(end, TRANSPORT_MARGIN_DAYS);
  const travelDays = tripItems.flatMap(({ category, dayDate }) =>
    category === "TRANSPORT" && dayDate && dayDate >= firstAllowed && dayDate <= lastAllowed ? [dayDate] : []);
  const startDays = new Set([...tripDays, ...travelDays]);
  const ongoing = tripItems.filter((item) =>
    item.category === "TRANSPORT" && item.dayDate && startDays.has(item.dayDate)
    && item.endDate && item.endDate !== item.dayDate);
  const days = [...new Set([...startDays, ...ongoing.map((item) => item.endDate!)])].sort();
  const dayKeys = new Set(days);

  // Items with no day, or a day outside the trip's range, stay in the plan column.
  const unscheduled = tripItems.filter((item) => !item.dayDate || !dayKeys.has(item.dayDate));

  const columns = [
    { heading: UNSCHEDULED, items: unscheduled },
    ...days.map((day) => ({ heading: day, items: tripItems.filter((item) => item.dayDate === day) })),
  ];

  return (
    <DndContext {...contextProps}>
      {error && <ErrorAlert message={error.message} />}
      <section className="flex gap-2 overflow-x-auto p-4">
        {columns.map(({ heading, items }) => (
          <TripItemColumn key={heading} heading={heading} items={items.sort(byTimeThenPosition)}
            ongoing={ongoing.filter((item) => item.endDate === heading)}
            outsideTrip={heading !== UNSCHEDULED && (heading < start || heading > end)} {...handlers} />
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

interface TripItemSectionProps extends TripItemDialogHandlers {
  tripItems: TripItemFieldsFragment[];
  start: string; // yyyy-MM-dd
  end: string;
  triggerHandler: ReactDialog.Handle<string>;
}

export default TripItemSection
