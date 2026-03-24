"use client";

import { Button } from "@/components/ui/button";
import React from "react";

interface UpdateButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  loading?: boolean;
}

export const UpdateButton: React.FC<UpdateButtonProps> = ({
  children,
  loading = false,
  disabled,
  ...props
}) => {
  return (
    <Button
      {...props}
      disabled={loading || disabled}
      className={`w-50 h-11.25 bg-[#FF8000] text-white rounded-md flex items-center justify-center gap-2 hover:opacity-50 cursor-pointer
        ${props.className || ""}`}
    >
      {loading && (
        <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin" 
          style={{ borderColor: "white", borderTopColor: "#FF8000" }}
        />
      )}
      {children || "Update"}
    </Button>
  );
};