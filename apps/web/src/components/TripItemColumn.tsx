import { useDroppable } from '@dnd-kit/core'
import { Dialog as ReactDialog } from "@base-ui/react/dialog";

import { DialogTrigger, Button } from "@/components/ui"
import type { TripItemFieldsFragment } from '../gql/graphql'
import type { TripItemDialogHandlers } from "../lib/tripItems";
import TripItemCard from "./TripItemCard";

const TripItemColumn = ({ heading, items, triggerHandler, ...handlers }: TripItemColumnProps) => {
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
            <TripItemCard key={item.id} item={item} {...handlers} />
          ))}
        </ul>
      )}
      <DialogTrigger id={`trigger-${heading}`} handle={triggerHandler} payload={heading} render={<Button variant="secondary">Add New</Button>} />
    </section>
  );
}

interface TripItemColumnProps extends TripItemDialogHandlers {
  heading: string;
  items: TripItemFieldsFragment[];
  triggerHandler: ReactDialog.Handle<string>;
}

export default TripItemColumn
