import React, { ReactNode } from "react";
import { Stack } from "@mui/material";

type FormRowProps = {
  children: ReactNode;
  spacing?: number; // space between items
  alignItems?: "flex-start" | "center" | "flex-end" | "stretch";
  justifyContent?:
    | "flex-start"
    | "center"
    | "flex-end"
    | "space-between"
    | "space-around";
  wrap?: "nowrap" | "wrap" | "wrap-reverse";
};

const FormRow: React.FC<FormRowProps> = ({
  children,
  spacing = 1.5,
  alignItems = "flex-start",
  justifyContent = "flex-start",
  wrap = "nowrap",
}) => {
  return (
    <Stack
      direction="row"
      spacing={spacing}
      alignItems={alignItems}
      justifyContent={justifyContent}
      flexWrap={wrap}
    >
      {children}
    </Stack>
  );
};

export default FormRow;
