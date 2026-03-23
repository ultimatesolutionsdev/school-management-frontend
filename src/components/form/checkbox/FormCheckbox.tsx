"use client";
import { Controller, Control, FieldValues, Path } from "react-hook-form";
import {
  FormControl,
  FormHelperText,
  FormControlLabel,
  Checkbox,
} from "@mui/material";

type FormCheckboxProps<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  label: string;
  rules?: Record<string, any>;
  error?: boolean;
  errorMessage?: string;
};

function FormCheckbox<T extends FieldValues>({
  name,
  control,
  label,
  rules,
  error,
  errorMessage,
}: FormCheckboxProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => {
        const showError = error ?? !!fieldState.error;

        return (
          <FormControl error={showError}>
            <FormControlLabel
              control={
                <Checkbox
                  {...field}
                  checked={!!field.value} // ensure boolean
                />
              }
              label={label}
            />
            {showError && (
              <FormHelperText>
                {errorMessage || fieldState.error?.message}
              </FormHelperText>
            )}
          </FormControl>
        );
      }}
    />
  );
}

export default FormCheckbox;
