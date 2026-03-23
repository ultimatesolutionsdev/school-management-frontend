import React from "react";
import { Button, Typography } from "@mui/material";
import Image from "next/image";

type AddButtonProps = {
  onClick?: () => void;
  text?: string;
  disabled?: boolean;
};

// Page Top AddButton
export default function AddButton({
  onClick,
  disabled = false,
  text = "Add",
}: AddButtonProps) {
  return (
    <Button
      onClick={onClick}
      type="button"
      disabled={disabled}
      sx={[
        {
          height: 40,
          ":hover": { opacity: 0.9 },
          backgroundColor: "#10B981",
          color: "black",
          overflow: "hidden",
          display: "flex",
          justifyContent: "flex-start",
          alignItems: "center",
          gap: 1,
          px: 3,
          mb: 1
        },
      ]}
      variant="outlined"
    >
      <Image src="/icons/add.png" alt="add" width={15} height={15} />
      <Typography
        style={{
          fontSize: "14px",
          fontWeight: "regular",
          color: "white",
          flexShrink: 0,
        }}
      >
        {text}
      </Typography>
    </Button>
  );
}
