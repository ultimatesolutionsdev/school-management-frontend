"use client";

import { Button } from "@/components/ui/button";
import React from "react";

interface SaveButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  loading?: boolean;
}

export const SaveButton: React.FC<SaveButtonProps> = ({
  children,
  loading = false,
  disabled,
  ...props
}) => {
  return (
    <Button
      {...props}
      disabled={loading || disabled}
      className={`w-50 h-11.25 bg-green-500 text-white rounded-md flex items-center justify-center gap-2 hover:opacity-50 cursor-pointer
        ${props.className || ""}`}
    >
      {loading && (
        <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin" />
      )}
      {children || "Save"}
    </Button>
  );
};