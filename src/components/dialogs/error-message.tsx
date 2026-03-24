"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

type ErrorMessageProps = {
  error: any
  title?: string
  open?: boolean
  onClose?: () => void
}

export function ErrorMessage({
  error,
  title = "ERROR",
  open = false,
  onClose,
}: ErrorMessageProps) {

  const errMsgStr =
    typeof error === "string"
      ? error
      : error?.response?.data?.message || JSON.stringify(error, null, 2)

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="min-h-[20vh] min-w-[40vw]">
        
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">
            {title}
          </DialogTitle>
        </DialogHeader>

        <div className="overflow-auto">
          <pre className="text-sm whitespace-pre-wrap break-all">
            {errMsgStr}
          </pre>
        </div>

        <DialogFooter>
          <Button onClick={onClose}>
            OK
          </Button>
        </DialogFooter>

      </DialogContent>
    </Dialog>
  )
}