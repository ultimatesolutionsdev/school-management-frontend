"use client";

import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
} from "@/components/ui/field";
import { Clock } from "lucide-react";
import { useRef } from "react";
import dayjs from "dayjs";

interface FormTimePickerProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  optional?: boolean;
}

export function FormTimePicker<T extends FieldValues>({
  control,
  name,
  label,
  optional,
}: FormTimePickerProps<T>) {
  const timeRef = useRef<HTMLInputElement | null>(null);

  const openPicker = () => {
    if (timeRef.current?.showPicker) {
      timeRef.current.showPicker();
    } else {
      timeRef.current?.click();
    }
  };

  const formatTime = (value?: string) => {
    if (!value) return "";
    return dayjs(value, "HH:mm").format("hh:mm A");
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          {label && (
            <FieldLabel>
              {label} {optional && "(Optional)"}
            </FieldLabel>
          )}

          <FieldContent>
            <div className="relative">
              {/* Display Input */}
              <Input
                readOnly
                value={formatTime(field.value)}
                onClick={openPicker}
                placeholder="Select time"
                className="cursor-pointer pr-9"
                aria-invalid={fieldState.invalid}
              />

              {/* Clock Icon */}
              <Clock
                size={18}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              />

              {/* Hidden Native Time Picker */}
              <input
                ref={timeRef}
                type="time"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(e.target.value)}
                className="absolute inset-0 opacity-0 pointer-events-none"
              />
            </div>

            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </FieldContent>
        </Field>
      )}
    />
  );
}
