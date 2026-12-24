import type { TripItemFieldsFragment  } from '../gql/graphql'

const TripItemSection = ({ tripItems }: TripItemSectionProps) => {
    return (
        <>
            {tripItems.length === 0 ? (
                <p>No items yet</p>
            ) : (
                <ul>
                {tripItems.map((item) => (
                    <li key={item.id}>{item.dayDate} – {item.title} ({item.category})</li>
                ))}
                </ul>
            )}
        </>
    )
}

interface TripItemSectionProps {
    tripItems: TripItemFieldsFragment[]
}

export default TripItemSection