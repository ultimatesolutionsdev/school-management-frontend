import React from "react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

type OverlayLoadingProps = {
  open?: boolean;
};

export function OverlayLoading({ open = true }: OverlayLoadingProps) {
  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="w-40 h-40 flex items-center justify-center bg-transparent shadow-none p-0">
        <div className="w-16 h-16 border-4 border-t-transparent border-blue-500 rounded-full animate-spin" />
      </DialogContent>
    </Dialog>
  );
}