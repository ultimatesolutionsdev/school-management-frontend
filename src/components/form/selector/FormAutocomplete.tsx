"use client";
import React from "react";
import { Controller, Control, FieldValues, Path } from "react-hook-form";
import { FormControl, FormHelperText, TextField } from "@mui/material";
import Autocomplete from "@mui/material/Autocomplete";
import { FormLabel } from "../text";

type AddNewOption = { __add_new__: true; label: string };
const isAddNew = (option: any): option is AddNewOption =>
  "__add_new__" in option && option.__add_new__ === true;

type FormAutocompleteProps<T extends FieldValues, OptionType extends object> = {
  name: Path<T>;
  control: Control<T>;
  label: string;
  options?: OptionType[];
  getOptionLabel: (option: OptionType) => string;
  isOptionEqualToValue?: (
    option: OptionType,
    value: OptionType | null,
  ) => boolean;
  placeholder?: string;
  multiple?: boolean;
  visibleAddNew?: boolean;
  onAddNew?: () => void;
  optional?: boolean;
};

function FormAutocomplete<T extends FieldValues, OptionType extends object>({
  name,
  control,
  label,
  options = [],
  getOptionLabel,
  isOptionEqualToValue,
  placeholder,
  multiple = false,
  visibleAddNew = false,
  onAddNew,
  optional = false,
}: FormAutocompleteProps<T, OptionType>) {
  const [inputValue, setInputValue] = React.useState("");

  const extendedOptions: readonly (OptionType | AddNewOption)[] = visibleAddNew
    ? [{ __add_new__: true, label: "➕ Add New" }, ...options]
    : options;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const showError = !!fieldState.error;

        const value = multiple
          ? Array.isArray(field.value)
            ? field.value
            : []
          : field.value || null;

        const handleChange = (
          _: React.SyntheticEvent,
          newValue:
            | OptionType
            | AddNewOption
            | (OptionType | AddNewOption)[]
            | null,
        ) => {
          if (multiple) {
            const filtered = (newValue as (OptionType | AddNewOption)[]).filter(
              (v) => !isAddNew(v),
            );
            field.onChange(filtered);
          } else {
            if (!newValue) {
              field.onChange(null);
              return;
            }

            if (isAddNew(newValue)) {
              if (onAddNew) onAddNew();
              setInputValue("");
              return;
            }

            field.onChange(newValue as OptionType);
          }
        };

        return (
          <FormControl fullWidth error={showError}>
            <FormLabel optional={optional}>{label}</FormLabel>
            <Autocomplete<OptionType | AddNewOption, boolean, false, false>
              multiple={multiple}
              options={extendedOptions as (OptionType | AddNewOption)[]}
              value={value}
              inputValue={inputValue}
              onInputChange={(_, newInput, reason) => {
                if (reason === "reset" && newInput === "➕ Add New") return;
                setInputValue(newInput);
              }}
              onChange={handleChange}
              isOptionEqualToValue={(option, val) =>
                isAddNew(option)
                  ? false
                  : isOptionEqualToValue
                    ? isOptionEqualToValue(
                        option as OptionType,
                        val as OptionType,
                      )
                    : option === val
              }
              getOptionLabel={(option) =>
                isAddNew(option)
                  ? option.label
                  : getOptionLabel(option as OptionType)
              }
              renderOption={(props, option) => {
                const { key, ...otherProps } = props;
                return (
                  <li
                    key={key}
                    {...otherProps}
                    style={
                      isAddNew(option)
                        ? { fontWeight: 600, color: "primary.main" }
                        : {}
                    }
                  >
                    {isAddNew(option)
                      ? option.label
                      : getOptionLabel(option as OptionType)}
                  </li>
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder={placeholder}
                  error={showError}
                />
              )}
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

export default FormAutocomplete;
