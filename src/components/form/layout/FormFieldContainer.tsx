import React, { ReactNode } from "react";
import { Stack } from "@mui/material";

type FormFieldContainerProps = {
  children: ReactNode;
  direction?: "row" | "column"; // default is column
  spacing?: number; // gap between fields
  alignItems?: "flex-start" | "center" | "flex-end" | "stretch" | "baseline";
  justifyContent?:
    | "flex-start"
    | "center"
    | "flex-end"
    | "space-between"
    | "space-around"
    | "space-evenly";
  wrap?: "nowrap" | "wrap" | "wrap-reverse";
};

const FormFieldContainer: React.FC<FormFieldContainerProps> = ({
  children,
  direction = "column",
  spacing = 1.5,
  alignItems = "stretch",
  justifyContent = "flex-start",
  wrap = "wrap",
}) => {
  return (
    <Stack
      direction={direction}
      spacing={spacing}
      alignItems={alignItems}
      justifyContent={justifyContent}
      flexWrap={wrap}
    >
      {children}
    </Stack>
  );
};

export default FormFieldContainer;
