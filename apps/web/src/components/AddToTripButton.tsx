import { Button } from "@/components/ui"
import type { CreateTripItemInput } from "../gql/graphql"
import { useCreateTripItem } from "@/lib/tripItemActions"
import ErrorAlert from "./ErrorAlert"

const AddToTripButton = ({ input, added, name }: AddToTripButtonProps) => {
  const [createTripItem, { loading, error }] = useCreateTripItem()

  const add = async () => {
    try {
      await createTripItem({ variables: { input } })
    } catch {
      return
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Button type="button" variant="secondary" size="sm" disabled={added || loading} onClick={add}
        aria-label={added ? `${name} added` : `Add ${name} to trip`}>
        {added ? "Added" : loading ? "Adding..." : "Add to trip"}
      </Button>
      {error && <ErrorAlert message={error.message} />}
    </div>
  )
}

interface AddToTripButtonProps {
  input: CreateTripItemInput;
  added: boolean;
  name: string;
}

export default AddToTripButton
