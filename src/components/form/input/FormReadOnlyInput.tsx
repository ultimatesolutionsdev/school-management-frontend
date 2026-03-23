import React from "react";
import { FormControl, OutlinedInput, useTheme } from "@mui/material";
import { FormLabel } from "../text";

type FormReadOnlyInputProps = {
  label: string;
  value: string | number | Date;
};

const FormReadOnlyInput: React.FC<FormReadOnlyInputProps> = ({
  label,
  value,
}) => {
  const theme = useTheme();

  return (
    <FormControl fullWidth>
      <FormLabel>{label}</FormLabel>
      <OutlinedInput
        disabled
        value={value || "-"}
        sx={{
          "&.Mui-disabled": {
            backgroundColor: theme.palette.core?.disabled ,
          },
        }}
      />
    </FormControl>
  );
};

export default FormReadOnlyInput;
