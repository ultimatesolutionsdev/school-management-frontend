"use client";
import { Controller, Control, FieldValues, Path } from "react-hook-form";
import { FormControl, FormHelperText } from "@mui/material";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import dayjs, { Dayjs } from "dayjs";
import { FormLabel } from "../text";

type FormTimePickerProps<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  label: string;
  rules?: Record<string, any>;
  error?: boolean;
  errorMessage?: string;
  format?: string; // e.g., "HH:mm"
};

function FormTimePicker<T extends FieldValues>({
  name,
  control,
  label,
  rules,
  error,
  errorMessage,
  format = "HH:mm",
}: FormTimePickerProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => {
        const showError = error ?? !!fieldState.error;

        return (
          <FormControl fullWidth error={showError}>
            <FormLabel>{label}</FormLabel>
            <TimePicker
              {...field}
              views={["hours", "minutes"]}
              format={format}
              value={
                field.value ? dayjs(field.value, ["HH:mm", "HH:mm:ss"]) : null
              }
              onChange={(newValue: Dayjs | null) => field.onChange(newValue)}
              slotProps={{
                textField: {
                  size: "small",
                  error: showError,
                  helperText: showError
                    ? errorMessage || fieldState.error?.message
                    : "",
                },
              }}
            />
            {showError && !fieldState.error?.message && errorMessage && (
              <FormHelperText>{errorMessage}</FormHelperText>
            )}
          </FormControl>
        );
      }}
    />
  );
}

export default FormTimePicker;
