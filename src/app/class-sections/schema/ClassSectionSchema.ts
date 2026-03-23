import * as yup from "yup";

export const classSectionSchema = yup.object({
  academicYear: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(null)
    .required("Academic Year is required."),
  teacher: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(null)
    .required("Teacher is required."),
  room: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(null)
    .required("Room is required."),
  grade: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(null)
    .required("Grade is required."),
  className: yup.string().required("Class name is required"),
  capacity: yup.number().required("Capacity is required"),
});

export type IFormInput = yup.InferType<typeof classSectionSchema>;
