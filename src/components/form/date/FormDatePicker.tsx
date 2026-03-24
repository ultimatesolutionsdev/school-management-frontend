"use client";
import {
  Controller,
  Control,
  FieldValues,
  Path,
  ControllerProps,
} from "react-hook-form";
import { FormControl, FormHelperText } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";
import { FormLabel } from "../text";

type FormDatePickerProps<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  label: string;
  minDate?: Dayjs;
  maxDate?: Dayjs;
  optional?: boolean;
};

export default function MUIFormDatePicker<T extends FieldValues>({
  name,
  control,
  label,
  minDate,
  maxDate,
  optional = false,
}: FormDatePickerProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const showError = !!fieldState.error;

        const value: Dayjs | null =
          field.value && dayjs(field.value).isValid()
            ? dayjs(field.value)
            : null;

        return (
          <FormControl fullWidth error={showError}>
            <FormLabel optional={optional}>{label}</FormLabel>
            <DatePicker
              {...field}
              value={value}
              minDate={minDate}
              maxDate={maxDate}
              format="DD/MM/YYYY"
              onChange={
                (newValue) =>
                  field.onChange(newValue ? newValue.toISOString() : undefined) // important
              }
              slotProps={{
                textField: {
                  size: "small",
                  fullWidth: true,
                  placeholder: "DD/MM/YYYY",
                  error: showError,
                  sx: { fontSize: 14 },
                },
                day: { sx: { fontSize: 14 } },
                calendarHeader: { sx: { fontSize: 14 } },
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
