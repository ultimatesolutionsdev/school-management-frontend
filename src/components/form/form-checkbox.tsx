"use client";
import * as React from "react";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
} from "@/components/ui/field";

interface FormCheckboxProps<FormType extends FieldValues> {
  control: Control<FormType>;
  name: Path<FormType>;
  label: string;
}

export function FormCheckbox<FormType extends FieldValues>({
  control,
  name,
  label,
}: FormCheckboxProps<FormType>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={field.value || false}
              onCheckedChange={(checked) => field.onChange(checked)}
            />
            <span>{label}</span>
          </label>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
