import { eachDayOfInterval, format, parseISO } from 'date-fns'
import type { TripItemFieldsFragment } from '../gql/graphql'
import { DialogTrigger, Button } from "@/components/ui"
import { Dialog as ReactDialog } from "@base-ui/react/dialog";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";

const byPosition = (a: TripItemFieldsFragment, b: TripItemFieldsFragment) => a.position - b.position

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

  // Items with no day, or a day outside the trip's range, stay in the plan column.
  const unscheduled = tripItems
    .filter((item) => !item.dayDate || !dayKeys.has(item.dayDate))
    .sort(byPosition);

  return (
    <section className="flex gap-4 overflow-x-auto">
      <ItemColumn heading={"Unscheduled"} items={unscheduled} triggerHandler={triggerHandler}
        editHandler={editHandler} deleteHandler={deleteHandler} />
      {days.map((day) => (
        <ItemColumn
          key={day}
          heading={format(parseISO(day), "yyyy-MM-dd")}
          items={tripItems
            .filter((item) => item.dayDate === day)
            .sort(byPosition)}
          triggerHandler={triggerHandler}
          editHandler={editHandler}
          deleteHandler={deleteHandler}
        />
      ))}
    </section>
  );
};

const ItemColumn = ({ heading, items, triggerHandler, editHandler, deleteHandler }: ItemColumnProps) => {
  return (
    <section className="min-w-48 flex-1">
      <h3>
        {heading}
      </h3>
      {items.length === 0 ? (
        <>
          <p>No items yet</p>
        </>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-1">
              <span className="min-w-0 flex-1 break-words">
                {item.title} ({item.category})
              </span>
              <DialogTrigger handle={editHandler} payload={item}
                render={<Button variant="ghost" size="icon-sm" aria-label={`Edit ${item.title}`}><HugeiconsIcon icon={PencilEdit02Icon} /></Button>} />
              <DialogTrigger handle={deleteHandler} payload={item}
                render={<Button variant="ghost" size="icon-sm" aria-label={`Delete ${item.title}`}><HugeiconsIcon icon={Delete02Icon} /></Button>} />
            </li>
          ))}
        </ul>
      )}
      <DialogTrigger id={`trigger-${heading}`} handle={triggerHandler} payload={heading} render={<Button variant="secondary">Add New</Button>} />
    </section>
  );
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

export default TripItemSection