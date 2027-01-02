import type { TripItemFieldsFragment } from '../gql/graphql'

const OngoingTripItemCard = ({ item }: { item: TripItemFieldsFragment }) => (
  <li className="m-1 rounded-md border border-dashed border-foreground/30 px-3 py-2 text-muted-foreground">
    <span className="block break-words">{item.title}</span>
    <span className="block text-xs">until {item.endTime?.slice(0, 5)}</span>
  </li>
)

export default OngoingTripItemCard
