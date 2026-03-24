"use client";

import { Button } from "@/components/ui/button";
import React from "react";

interface CancelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  buttonText?: string;
}

export function CancelButton({
  buttonText = "Cancel",
  ...props
}: CancelButtonProps) {
  return (
    <Button
      {...props}
      className={`w-50 h-11.25 bg-white border border-gray-300 text-black rounded-md hover:opacity-50 cursor-pointer
        ${props.className || ""}`}
      type={props.type || "button"}
    >
      {buttonText}
    </Button>
  );
}
