"use client";
import { Controller, Control, FieldValues, Path } from "react-hook-form";
import {
  FormControl,
  FormHelperText,
  OutlinedInput,
  Box,
  Typography,
} from "@mui/material";
import { FormLabel } from "../text";

type FormPhoneInputProps<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  label: string;
  prefix?: string; // default "09"
  disabled?: boolean;
  optional?: boolean;
};

function isValidNumberOnly(value: string) {
  return /^\d*$/.test(value);
}

function FormPhoneNoInput<T extends FieldValues>({
  name,
  control,
  label,
  prefix = "09",
  disabled = false,
  optional = false,
}: FormPhoneInputProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const showError = !!fieldState.error;

        // Display input without the prefix in the text field
        const displayValue = field.value
          ? String(field.value).replace(new RegExp(`^${prefix}`), "")
          : "";

        return (
          <FormControl fullWidth error={showError}>
            <FormLabel optional={optional}>{label}</FormLabel>
            <OutlinedInput
              startAdornment={
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    px: 1,
                    borderRight: "2px solid #ccc",
                    borderRadius: "4px 0 0 4px",
                    height: "100%",
                  }}
                >
                  <Typography>{prefix}</Typography>
                </Box>
              }
              value={displayValue}
              onChange={(e) => {
                const inputValue = e.target.value;
                if (inputValue === "") {
                  field.onChange("");
                } else if (isValidNumberOnly(inputValue)) {
                  field.onChange(prefix + inputValue);
                }
              }}
              error={showError}
              disabled={disabled}
              sx={{
                "& .MuiInputBase-input": {
                  marginLeft: "10px",
                },
              }}
            />
            {showError && (
              <FormHelperText>{fieldState.error?.message}</FormHelperText>
            )}
          </FormControl>
        );
      }}
    />
  );
}

export default FormPhoneNoInput;
