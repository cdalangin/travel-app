import { eachDayOfInterval, format, parseISO } from 'date-fns'
import type { TripItemFieldsFragment } from '../gql/graphql'
import { DialogTrigger } from "@/components/ui"
import { Dialog as ReactDialog } from "@base-ui/react/dialog";

const byPosition = (a: TripItemFieldsFragment, b: TripItemFieldsFragment) => a.position - b.position

const TripItemSection = ({
  tripItems,
  start,
  end,
  triggerHandler,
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
    <div className="flex gap-4 overflow-x-auto">
      <ItemColumn heading={"Unscheduled"} items={unscheduled} triggerHandler={triggerHandler} /> 
      {days.map((day) => (
        <ItemColumn
          key={day}
          heading={format(parseISO(day), "yyyy-MM-dd")}
          items={tripItems
            .filter((item) => item.dayDate === day)
            .sort(byPosition)}
          triggerHandler={triggerHandler} 
        />
      ))}
    </div>
  );
};

const ItemColumn = (
  { heading, items, triggerHandler }: 
  { heading: string, items: TripItemFieldsFragment[], triggerHandler: ReactDialog.Handle<string>} ) => {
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
              <li key={item.id}>
                {item.title} ({item.category})
              </li>
            ))}
          </ul>
        )}
        <DialogTrigger id={`trigger-${heading}`} handle={triggerHandler} payload={heading}>
          Add New
        </DialogTrigger>
      </section>
    );
}

interface TripItemSectionProps {
  tripItems: TripItemFieldsFragment[];
  start: string; // yyyy-MM-dd
  end: string;
  triggerHandler: ReactDialog.Handle<string>;
}

export default TripItemSection