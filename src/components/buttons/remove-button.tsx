"use client"

import Image from "next/image"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type RemoveButtonProps = {
  onClick?: () => void
}

export function RemoveButton({ onClick }: RemoveButtonProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClick}
            className="cursor-pointer"
          >
            <Image
              alt="remove icon"
              src="/icons/remove.png"
              width={15}
              height={15}
            />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Remove</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}