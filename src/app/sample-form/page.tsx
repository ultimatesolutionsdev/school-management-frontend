"use client";

import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import {
  FormInput,
  FormDatePicker,
  FormSelector,
  FormMultipleSelector,
  FormTimePicker,
  SaveButton,
  FormCheckbox,
} from "@/components";

// Sample Options
const roles = [
  { id: 1, title: "Admin", color: "red" },
  { id: 2, title: "Teacher", color: "blue" },
  { id: 3, title: "Student", color: "green" },
];

const semesters = [
  { id: "1", name: "Semester 1" },
  { id: "2", name: "Semester 2" },
];

const schema = yup.object({
  academicYear: yup.string().required("Academic Year is required"),
  startDate: yup.date().required("Start Date is required"),
  endDate: yup.date().required("End Date is required"),

  startTime: yup.string().required("Start Time is required"),
  endTime: yup.string().required("End Time is required"),

  semester: yup.object().required("Semester is required"),
  roles: yup.array().min(1, "At least one role must be selected"),
  active: yup.boolean(),
});

type FormData = yup.InferType<typeof schema>;

export default function SampleForm() {
  const { handleSubmit, control, reset } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      academicYear: "",
      startDate: undefined,
      endDate: undefined,
      startTime: "",
      endTime: "",
      semester: undefined,
      roles: [],
      active: false,
    },
  });

  const onSubmit: SubmitHandler<FormData> = (data) => {
    console.log("Form Submitted:", data);
    alert(JSON.stringify(data, null, 2));
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
      {/* Text Input */}
      <FormInput
        control={control}
        name="academicYear"
        label="Academic Year"
        placeholder="e.g. 2025-2026"
      />

      {/* Date Pickers */}
      <FormDatePicker control={control} name="startDate" label="Start Date" />
      <FormDatePicker control={control} name="endDate" label="End Date" />

      {/* Time Pickers */}
      <FormTimePicker control={control} name="startTime" label="Start Time" />
      <FormTimePicker control={control} name="endTime" label="End Time" />

      {/* Single Select */}
      <FormSelector
        control={control}
        name="semester"
        label="Semester"
        options={semesters}
        placeholder="Select Semester"
        renderLabel={(option) => option.name}
      />

      {/* Multi Select */}
      <FormMultipleSelector
        control={control}
        getKey={(role) => role.id}
        name="roles"
        options={roles}
        placeholder="Select roles"
        renderLabel={(option) => option.title}
        label="Roles"
      />

      {/* Checkbox */}
      <FormCheckbox control={control} name="active" label="Active" />

      {/* Submit */}
      <SaveButton type="submit" />
    </form>
  );
}