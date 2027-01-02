import { useEffect, useRef, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"

import { Alert, AlertAction, AlertDescription, Button } from "@/components/ui"

const ErrorAlert = ({ message }: { message: string }) => {
  const [closed, setClosed] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (ref.current && !ref.current.matches(":popover-open")) ref.current.showPopover()
  }, [])

  if (closed) return null

  return (
    <div ref={ref} popover="manual"
      className="inset-auto top-4 left-1/2 m-0 w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 border-0 bg-transparent p-0">
      <Alert variant="destructive" className="shadow-lg">
        <AlertDescription>{message}</AlertDescription>
        <AlertAction>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Dismiss error" onClick={() => setClosed(true)}>
            <HugeiconsIcon icon={Cancel01Icon} />
          </Button>
        </AlertAction>
      </Alert>
    </div>
  )
}

export default ErrorAlert
