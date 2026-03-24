"use client";
import * as React from "react";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
} from "@/components/ui/field";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react"; // <- import
interface FormMultipleSelectorProps<FormType extends FieldValues, OptionType> {
  control: Control<FormType>;
  name: Path<FormType>;
  options: OptionType[];
  placeholder?: string;
  /** Function to render each option, receives (option, selected) */
  renderLabel: (option: OptionType, selected?: boolean) => React.ReactNode;
  /** Function to extract unique key from option */
  getKey: (option: OptionType) => string | number;
  label?: string;
  optional?: boolean;
}

export function FormMultipleSelector<FormType extends FieldValues, OptionType>({
  control,
  name,
  options,
  placeholder = "Select items",
  renderLabel,
  getKey,
  label,
  optional = false,
}: FormMultipleSelectorProps<FormType, OptionType>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const selected: OptionType[] = field.value || [];

        const toggleValue = (val: OptionType) => {
          const valKey = getKey(val);
          const isSelected = selected.some((s) => getKey(s) === valKey);
          const newValue = isSelected
            ? selected.filter((s) => getKey(s) !== valKey)
            : [...selected, val];
          field.onChange(newValue);
        };

        const selectedLabels = selected
          .map((opt) => renderLabel(opt, true))
          .reduce((prev, curr) => (prev ? `${prev}, ${curr}` : curr), "");

        return (
          <Field data-invalid={fieldState.invalid}>
            {label && (
              <FieldLabel>
                {label}
                {optional && "(Optional)"}
              </FieldLabel>
            )}
            <FieldContent>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      "h-10 w-full justify-between",
                      fieldState.invalid && "border-destructive", // ShadCN red border for invalid
                    )}
                  >
                    <span
                      className={`flex-1 text-left ${
                        selected.length === 0 ? "text-muted-foreground" : ""
                      }`}
                    >
                      {selected.length > 0 ? selectedLabels : placeholder}
                    </span>
                    <ChevronDown className="ml-2 h-4 w-4 text-muted-foreground" />
                  </Button>
                </PopoverTrigger>

                <PopoverContent className="w-full p-2 max-h-64 overflow-auto">
                  <div className="space-y-1">
                    {options.map((option) => {
                      const isSelected = selected.some(
                        (s) => getKey(s) === getKey(option),
                      );
                      return (
                        <div
                          key={getKey(option)}
                          onClick={() => toggleValue(option)}
                          className={cn(
                            "flex items-center gap-2 px-2 py-1 rounded cursor-pointer hover:bg-muted w-full",
                            isSelected ? "bg-muted" : "",
                          )}
                        >
                          <Check
                            className={cn(
                              "h-4 w-4 shrink-0",
                              isSelected ? "opacity-100" : "opacity-0",
                            )}
                          />
                          {renderLabel(option, isSelected)}
                        </div>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </FieldContent>
          </Field>
        );
      }}
    />
  );
}
