"use client";
import Image from "next/image";
import { Button } from "@/components/ui/button";

type AddButtonProps = {
  onClick?: () => void;
  text?: string;
  disabled?: boolean;
};

// Page Top AddButton
export function AddButton({
  onClick,
  disabled = false,
  text = "Add",
}: AddButtonProps) {
  return (
    <Button
      onClick={onClick}
      type="button"
      disabled={disabled}
      variant="default"
      className="h-10 mb-1 flex items-center gap-2 px-3 justify-start bg-green-500 text-white hover:opacity-50 overflow-hidden cursor-pointer"
    >
      <Image src="/icons/add.png" alt="add" width={15} height={15} />
      <span className="text-sm font-normal shrink-0">{text}</span>
    </Button>
  );
}