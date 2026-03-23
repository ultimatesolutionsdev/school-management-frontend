"use client";
import { Controller, Control, FieldValues, Path } from "react-hook-form";
import {
  FormControl,
  FormHelperText,
  Select,
  MenuItem,
  Typography,
} from "@mui/material";
import { FormLabel } from "../text";

type Option = {
  label: string;
  value?: string | number; // ✅ undefined instead of null
};

type FormSelectorProps<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  label: string;
  options: Option[];
  visibleAddNew?: boolean;
  onAddNew?: () => void;
  optional?: boolean;
};

function FormSelector<T extends FieldValues>({
  name,
  control,
  label,
  options,
  visibleAddNew = false,
  onAddNew,
  optional,
}: FormSelectorProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const showError = !!fieldState.error;

        return (
          <FormControl fullWidth error={showError}>
            <FormLabel>{label}</FormLabel>
            <Select
              {...field}
              value={field.value ?? ""}
              displayEmpty
              onChange={(e) => {
                const value =
                  e.target.value === "" ? undefined : e.target.value;
                if (value === "__add_new__") {
                  // 👇 Do NOT call field.onChange here
                  if (onAddNew) onAddNew();
                  return;
                }

                // 👇 Only update form state if not "Add New"
                field.onChange(value);
              }}
            >
              {visibleAddNew && (
                <MenuItem
                  value="__add_new__"
                  sx={{ color: "primary.main", fontWeight: "bold" }}
                >
                  ➕ Add New
                </MenuItem>
              )}
              {options.map((opt, idx) => (
                <MenuItem key={idx} value={opt.value ?? ""}>
                  {opt.value === undefined || opt.value === "" ? (
                    <Typography sx={{ color: "#a09f9fff" }}>
                      {opt.label}
                    </Typography>
                  ) : (
                    opt.label
                  )}
                </MenuItem>
              ))}
            </Select>
            {showError && (
              <FormHelperText>{fieldState.error?.message}</FormHelperText>
            )}
          </FormControl>
        );
      }}
    />
  );
}

export default FormSelector;
