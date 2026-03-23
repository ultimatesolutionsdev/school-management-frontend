import React from "react";
import { Button, ButtonProps } from "@mui/material";
import { useTheme } from "@mui/material/styles";
interface CancelButtonProps extends ButtonProps {
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  style?: React.CSSProperties;
  buttonText?: string;
}

//Form CancelButton
export default function CancelButton(props: CancelButtonProps) {
  const theme = useTheme(); // get your MUI theme
  const { onClick, type = "button", ...buttonProps } = props;
  return (
    <Button
      onClick={onClick}
      type={type}
      variant="outlined"
      sx={{
        height: 45,
        bgcolor: "#fff",
        border: `1px solid ${theme.palette.core.border}`,
        borderRadius: "4px",
        color: "black",
        width: "200px",
        paddingY: 1,
        ":hover": { opacity: 0.5 },
      }}
      {...buttonProps}
    >
      Cancel
    </Button>
  );
}
