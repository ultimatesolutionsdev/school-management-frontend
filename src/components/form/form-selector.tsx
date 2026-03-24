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
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

interface FormSelectorProps<FormType extends FieldValues, OptionType> {
  control: Control<FormType>;
  name: Path<FormType>;
  options: OptionType[];
  placeholder?: string;
  label?: string;
  renderLabel: (option: OptionType, selected?: boolean) => React.ReactNode;
  optional?: boolean;
}

export function FormSelector<FormType extends FieldValues, OptionType>({
  control,
  name,
  options,
  placeholder = "Select...",
  renderLabel,
  label,
  optional = false,
}: FormSelectorProps<FormType, OptionType>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const selected: OptionType | undefined = field.value;

        const handleSelect = (val: OptionType) => {
          field.onChange(val);
        };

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
                      "w-full h-10 justify-between",
                      fieldState.invalid && "border-destructive",
                    )}
                  >
                    <span
                      className={cn(
                        "flex-1 text-left",
                        !selected && "text-muted-foreground",
                      )}
                    >
                      {selected ? renderLabel(selected, true) : placeholder}
                    </span>
                    <ChevronDown className="ml-2 h-4 w-4 text-muted-foreground" />
                  </Button>
                </PopoverTrigger>

                <PopoverContent className="w-full p-2 max-h-64 overflow-auto">
                  <div className="space-y-1">
                    {options.map((option, idx) => {
                      const isSelected = selected === option;
                      return (
                        <div
                          key={idx}
                          onClick={() => handleSelect(option)}
                          className={cn(
                            "flex items-center gap-2 px-2 py-1 rounded cursor-pointer hover:bg-muted w-full",
                            isSelected && "bg-muted",
                          )}
                        >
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
