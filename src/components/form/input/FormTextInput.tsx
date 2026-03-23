"use client";
import React from "react";
import { Controller, Control, FieldValues, Path } from "react-hook-form";
import {
  FormControl,
  OutlinedInput,
  FormHelperText,
  useTheme,
} from "@mui/material";
import { FormLabel } from "../text";
type FormTextInputProps<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  label: string;
  disabled?: boolean;
  inputType?: "text" | "integer" | "decimal" | "password"; // ✅ new combined prop
  placeholder?: string;
  multiline?: boolean;
  minRows?: number;
  //Custom Height is adding here
  height?: string | number;
  optional?: boolean;
};

function FormTextInput<T extends FieldValues>({
  name,
  control,
  label,
  disabled = false,
  inputType = "text",
  placeholder,
  multiline = false,
  minRows,
  height,
  optional = false,
}: FormTextInputProps<T>) {
  const theme = useTheme();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const showError = !!fieldState.error;

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
          field.onChange(e.target.value);
        };
        return (
          <FormControl fullWidth error={showError}>
            <FormLabel optional={optional}>{label}</FormLabel>
            <OutlinedInput
              {...field}
              type={inputType === "password" ? "password" : "text"} // always text for better control
              value={field.value ?? ""}
              onChange={handleChange}
              disabled={disabled}
              placeholder={placeholder}
              minRows={minRows}
              multiline={multiline}
              inputProps={{
                inputMode:
                  inputType === "integer" || inputType === "decimal"
                    ? "numeric"
                    : "text",
                pattern:
                  inputType === "integer"
                    ? "[0-9]*"
                    : inputType === "decimal"
                      ? "[0-9]*[.,]?[0-9]*"
                      : undefined,
              }}
              sx={{
                height: multiline ? "auto" : height || 40,
                "& .MuiInputBase-input": {
                  boxSizing: "border-box",
                },
                "& .MuiInputBase-input.MuiInputBase-inputMultiline": {
                  minHeight:
                    multiline && height
                      ? typeof height === "number"
                        ? `${height}px`
                        : `${height}`
                      : undefined,
                },
                "&.Mui-disabled": {
                  backgroundColor: theme.palette.core.disabled,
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

export default FormTextInput;
