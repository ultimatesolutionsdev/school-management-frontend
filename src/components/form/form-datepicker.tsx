"use client";

import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { ChevronDownIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
} from "@/components/ui/field";
import { formatDate } from "@/utils";

interface FormDatePickerProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  optional?: boolean;
}

export function FormDatePicker<T extends FieldValues>({
  control,
  name,
  label,
  optional = false,
}: FormDatePickerProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="mt-2">
          {label && (
            <FieldLabel>
              {label}
              {optional && "(Optional)"}
            </FieldLabel>
          )}

          <FieldContent className="w-full">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  data-empty={!field.value}
                  className={`h-10 w-full justify-between text-foreground text-left font-normal data-[empty=true]:text-muted-foreground
                    ${fieldState.invalid ? "border-destructive text-destructive" : ""}`}
                >
                  {field.value ? (
                    formatDate({ date: field.value })
                  ) : (
                    <span>select date</span>
                  )}
                  <ChevronDownIcon className="h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>

              <PopoverContent className="w-full max-w-100 p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value}
                  onSelect={field.onChange}
                  defaultMonth={field.value}
                />
              </PopoverContent>
            </Popover>

            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </FieldContent>
        </Field>
      )}
    />
  );
}
