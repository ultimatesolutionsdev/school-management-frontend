import { Button, ButtonProps } from "@mui/material";
import React from "react";

const UpdateButton: React.FC<ButtonProps> = (props) => {
  return (
    <Button
      variant="text"
      sx={{
        height: 45,
        bgcolor: "#FF8000",
        color: "#fff",
        width: "200px",
        paddingY: 1,
        borderRadius: "4px",
        ":hover": {
          bgcolor: "#FF8000",
          opacity: 0.8,
        },
      }}
      {...props}
    >
      Update
    </Button>
  );
};

export default UpdateButton;
