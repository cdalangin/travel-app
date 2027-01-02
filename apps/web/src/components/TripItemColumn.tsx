import { useDroppable } from '@dnd-kit/core'
import { Dialog as ReactDialog } from "@base-ui/react/dialog";

import { DialogTrigger, Button } from "@/components/ui"
import type { TripItemFieldsFragment } from '../gql/graphql'
import type { TripItemDialogHandlers } from "@/lib/tripItems";
import TripItemCard from "./TripItemCard";
import OngoingTripItemCard from "./OngoingTripItemCard";
import { totalCost } from "@/lib/budget";
import { formatPrice } from "@/lib/utils";

const TripItemColumn = ({ heading, items, ongoing, outsideTrip, triggerHandler, ...handlers }: TripItemColumnProps) => {
  const { setNodeRef, isOver } = useDroppable({ id: heading })

  const background = outsideTrip ? "border-2 border-dashed border-foreground/30" : "bg-neutral-100"

  const total = totalCost(items)

  return (
    <section ref={setNodeRef} className={`w-80 shrink-0 rounded-md ${background} ${isOver ? "bg-muted" : ""}`}>
      <div className="flex items-baseline gap-2">
        <h3 className="">{heading}</h3>
        {total > 0 && <span data-testid="column-total">{formatPrice(total, "USD")}</span>}
      </div>
      {items.length === 0 && ongoing.length === 0 ? (
        <>
          <p>No items yet</p>
        </>
      ) : (
        <ul>
          {ongoing.map((item) => (
            <OngoingTripItemCard key={item.id} item={item} />
          ))}
          {items.map((item) => (
            <TripItemCard key={item.id} item={item} outsideTrip={outsideTrip} {...handlers} />
          ))}
        </ul>
      )}
      {!outsideTrip && (
        <DialogTrigger id={`trigger-${heading}`} handle={triggerHandler} payload={heading} render={<Button variant="secondary">Add New</Button>} />
      )}
    </section>
  );
}

interface TripItemColumnProps extends TripItemDialogHandlers {
  heading: string;
  items: TripItemFieldsFragment[];
  ongoing: TripItemFieldsFragment[];
  outsideTrip: boolean;
  triggerHandler: ReactDialog.Handle<string>;
}

export default TripItemColumn
