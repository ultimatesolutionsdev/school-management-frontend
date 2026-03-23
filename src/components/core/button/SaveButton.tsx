import { Button, ButtonProps } from "@mui/material";
import React from "react";

//Form Save Button
const SaveButton: React.FC<ButtonProps> = ({ children, ...props }) => {
  return (
    <Button
      variant="text"
      sx={{
        height: 45,
        bgcolor: "#10B981",
        color: "#fff",
        width: "200px",
        borderRadius: "4px",
        paddingY: 1,
        ":hover": {
          bgcolor: "#10B981",
          opacity: 0.9,
        },
      }}
      {...props}
    >
      {children || "Save"}
    </Button>
  );
};

export default SaveButton;
