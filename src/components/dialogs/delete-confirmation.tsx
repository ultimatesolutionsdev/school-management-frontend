import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { IconButton } from "../buttons";

type DeleteConfirmationProps = {
  open: boolean;
  title?: string | null;
  onClose: () => void;
  onDelete?: () => void;
  message?: string;
  btnText?: string;
};

export function DeleteConfirmation({
  open,
  onClose,
  onDelete,
  title,
  message,
  btnText,
}: DeleteConfirmationProps) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md p-6 rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Confirmation
          </DialogTitle>
        </DialogHeader>

        <DialogDescription className="my-4">
          {message || `Are you sure you want to delete ${title}?`}
        </DialogDescription>

        <DialogFooter className="flex justify-center gap-4 mt-6">
          <Button
            onClick={onDelete}
            variant="default"
            className="px-6 bg-red-500 text-white text-md hover:opacity-50 cursor-pointer"
          >
            {btnText || "Confirm to Delete"}
          </Button>

          <Button
            variant="outline"
            onClick={onClose}
            className="cursor-pointer"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
