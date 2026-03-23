"use client";
import { Controller, Control, FieldValues, Path } from "react-hook-form";
import {
  FormControl,
  FormHelperText,
  FormControlLabel,
  Checkbox,
  Box,
  FormLabel,
  Typography,
} from "@mui/material";

type CheckboxOption = {
  value: number;
  label: string;
};

type FormCheckboxGroupProps<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  label: string;
  options: CheckboxOption[];
  rules?: Record<string, unknown>;
  error?: boolean;
  errorMessage?: string;
};

function FormCheckboxGroup<T extends FieldValues>({
  name,
  control,
  label,
  options,
  rules,
  error,
  errorMessage,
}: FormCheckboxGroupProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => {
        const showError = error ?? !!fieldState.error;
        const currentValue = field.value || [];

        const handleCheckboxChange = (
          optionValue: number,
          checked: boolean,
        ) => {
          let newValue: number[] = [];
          if (checked) {
            newValue = [...(currentValue as number[]), optionValue];
          } else {
            newValue = (currentValue as number[]).filter(
              (val: number) => val !== optionValue,
            );
          }
          field.onChange(newValue);
        };

        return (
          <FormControl error={showError} fullWidth>
            <FormLabel>{label}</FormLabel>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 1.5,
                border: "1px solid #e0e0e0",
                borderRadius: 1,
                p: 2,
                backgroundColor: "#fafafa",
                mt: 1,
              }}
            >
              {options.map((option) => (
                <FormControlLabel
                  key={option.value}
                  control={
                    <Checkbox
                      checked={(currentValue as number[]).includes(
                        option.value,
                      )}
                      onChange={(e) =>
                        handleCheckboxChange(option.value, e.target.checked)
                      }
                      size="small"
                      sx={{
                        color: "#10B981", // Unchecked color
                        "&.Mui-checked": {
                          color: "#10B981", // Checked tick color
                        },
                        "&.MuiCheckbox-indeterminate": {
                          color: "#10B981", // Indeterminate color
                        },
                      }}
                    />
                  }
                  label={
                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: "0.875rem",
                        lineHeight: 1.3,
                        wordBreak: "break-word",
                        maxWidth: "100%",
                      }}
                    >
                      {option.label}
                    </Typography>
                  }
                  sx={{
                    alignItems: "center",
                    margin: 0,
                    "& .MuiFormControlLabel-label": {
                      marginLeft: 1,
                    },
                  }}
                />
              ))}
            </Box>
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

export default FormCheckboxGroup;
