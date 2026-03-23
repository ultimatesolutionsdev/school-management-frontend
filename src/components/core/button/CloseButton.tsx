import React from "react";
import { IconButton, SxProps, Theme } from "@mui/material";
import Image from "next/image";

interface CloseButtonProps {
  onClick?: () => void;
  type?: "button";
  style?: React.CSSProperties;
  iconColor?: "black" | "white";
  sx?: SxProps<Theme>;
}

//CloseButton

export default function CloseButton({
  onClick,
  type = "button",
  style,
  sx,
}: CloseButtonProps) {
  return (
    <IconButton
      onClick={onClick}
      type={type}
      style={style}
      sx={{
        color: "#fff",
        borderRadius: 2,
        ...sx,
      }}
    >
      <Image src="/icons/close.png" alt="close" width={15} height={15} />
    </IconButton>
  );
}
