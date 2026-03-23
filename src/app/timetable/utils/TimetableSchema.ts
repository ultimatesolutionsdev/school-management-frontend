import * as yup from "yup";

const timetablePeriod = yup.object({
  employee: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(null)
    .required("Teacher is required."),
  subject: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(null)
    .required("Subject is required."),
  dayOfWeek: yup.string().required("Day of Week is required."),
  teachingTimePeriod: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(null)
    .required("TeachingTimePeriod is required."),
});

export const timetableSchema = yup.object({
  academicYear: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(null)
    .required("Academic Year is required."),
  classSection: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(null)
    .required("Class Section is required."),
  timetablePeriod: yup
    .array()
    .of(timetablePeriod)
    .min(1, "Timetable Period is required")
    .required("Timetable Period is required"),
});

export type IFormInput = yup.InferType<typeof timetableSchema>;
