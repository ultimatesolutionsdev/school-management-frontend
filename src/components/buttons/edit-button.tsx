"use client"

import Image from "next/image"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type EditButtonProps = {
  onClick?: () => void
}

export function EditButton({ onClick }: EditButtonProps) {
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
              alt="edit icon"
              src="/icons/edit.png"
              width={15}
              height={15}
            />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Edit</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}