import { DndContext, DragOverlay } from '@dnd-kit/core'; // TODO: Update to @dnd-kit/react once it reaches 1.0
import { eachDayOfInterval, format, parseISO } from 'date-fns'
import { Dialog as ReactDialog } from "@base-ui/react/dialog";

import { FieldError } from "@/components/ui"
import type { TripItemFieldsFragment } from '../gql/graphql'
import { byTimeThenPosition, UNSCHEDULED, type TripItemDialogHandlers } from "../lib/tripItems";
import { useTripItemDrag } from "../lib/useTripItemDrag";
import TripItemColumn from "./TripItemColumn";

const TripItemSection = ({ tripItems, start, end, ...handlers }: TripItemSectionProps) => {
  const { draggedItem, error, contextProps } = useTripItemDrag(tripItems);

  const days = eachDayOfInterval({
    start: parseISO(start),
    end: parseISO(end),
  }).map((d) => format(d, "yyyy-MM-dd"));
  const dayKeys = new Set(days);

  // Items with no day, or a day outside the trip's range, stay in the plan column.
  const unscheduled = tripItems.filter((item) => !item.dayDate || !dayKeys.has(item.dayDate));

  const columns = [
    { heading: UNSCHEDULED, items: unscheduled },
    ...days.map((day) => ({ heading: day, items: tripItems.filter((item) => item.dayDate === day) })),
  ];

  return (
    <DndContext {...contextProps}>
      {error && <FieldError>{error.message}</FieldError>}
      <section className="flex gap-2 overflow-x-auto p-4">
        {columns.map(({ heading, items }) => (
          <TripItemColumn key={heading} heading={heading} items={items.sort(byTimeThenPosition)} {...handlers} />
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
