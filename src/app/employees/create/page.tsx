"use client";
import {
  CancelButton,
  ErrorMessage,
  FormAutocomplete,
  FormDatePicker,
  FormFieldContainer,
  FormReadOnlyInput,
  FormRow,
  FormSelector,
  FormTextInput,
  OverlayLoading,
  SaveButton,
  SnackbarMessage,
} from "@/components";
import { useHeader } from "@/contexts";
import { EMPLOYEE_TYPES } from "@/data";
import { CityAPI, DepartmentAPI, TownshipAPI } from "@/services";
import { CreateEmployeeReq, EmployeeAPI } from "@/services/employee";
import { PositionAPI } from "@/services/position";
import {
  City,
  Department,
  ErrorMessageType,
  Position,
  SnackbarDataType,
  Subject,
} from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Box,
  Stack,
  Typography,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormHelperText,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { SubmitHandler, useForm, Controller } from "react-hook-form";
import useSWR, { mutate } from "swr";
import * as yup from "yup";

const schema = yup.object({
  employeeCode: yup.string().required("Employee Code is required"),
  name: yup.string().required("Name is required"),
  joinDate: yup.string().required("Joined Date is required"),
  nrc: yup.string().required("NRC No. is required"),
  phone: yup.string().required("Phone No. is required"),
  status: yup.string().optional(),
  gender: yup.string().oneOf(["Male", "Female"]).required("Gender is required"),
  dob: yup.string().required("Date Of Birth is required"),
  city: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(undefined)
    .required("City is required"),
  township: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(undefined)
    .required("Township is required"),
  address: yup.string().required("Address is required"),
  department: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(undefined)
    .required("Department is required"),
  position: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(undefined)
    .required("Position is required"),
  subject: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(undefined)
    .nullable()
    .when("employeeType", {
      is: (val: string) => val === "teacher",
      then: (schema) => schema.required("Subject is required"),
      otherwise: (schema) => schema.optional().nullable(),
    }),
  employeeType: yup.string().required("Employee Type is required"),
  qualification: yup
    .string()
    .default(undefined)
    .nullable()
    .when("employeeType", {
      is: (val: string) => val === "teacher",
      then: (schema) => schema.required("Qualification is required"),
      otherwise: (schema) => schema.optional().nullable(),
    }),
  driverLicenseNo: yup
    .string()
    .default(undefined)
    .nullable()
    .when("employeeType", {
      is: (val: string) => val === "driver",
      then: (schema) => schema.required("Driver License No. is required"),
      otherwise: (schema) => schema.optional().nullable(),
    }),
  driverLicenseExpireDate: yup
    .string()
    .default(undefined)
    .nullable()
    .when("employeeType", {
      is: (val: string) => val === "driver",
      then: (schema) =>
        schema.required("Driver License Expire Date is required"),
      otherwise: (schema) => schema.optional().nullable(),
    }),
});

type IFormInput = yup.InferType<typeof schema>;

export default function CreateEmployeePage() {
  const router = useRouter();
  const { setTitle } = useHeader();
  const {
    reset,
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<IFormInput>({
    resolver: yupResolver(schema),
    defaultValues: {
      status: "Active",
      gender: "Male",
      employeeType: "employee",
      city: undefined,
      township: undefined,
      department: undefined,
      position: undefined,
    },
  });
  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
  const employeeType = watch("employeeType");

  const { data: cityList } = useSWR("/api/cities", () => CityAPI.getList());
  const { data: townshipList } = useSWR("/api/townships", () =>
    TownshipAPI.getList(),
  );
  const { data: departmentList } = useSWR("/api/departments", () =>
    DepartmentAPI.getList(),
  );
  const { data: positionList } = useSWR("/api/positions", () =>
    PositionAPI.getList(),
  );
  const { data: subjectList } = useSWR("/api/subjects", () =>
    EmployeeAPI.getSubjects(),
  );

  const cityOptions = useMemo(() => {
    const cities = cityList || [];
    return cities.map((city: City) => ({
      value: city.id,
      label: city.name,
    }));
  }, [cityList]);
  const townshipOptions = useMemo(() => {
    const townships = townshipList || [];
    return townships.map((township) => ({
      value: township.id,
      label: township.name,
    }));
  }, [townshipList]);
  const departmentOptions = useMemo(() => {
    const departments = departmentList || [];
    return departments.map((department: Department) => ({
      value: department.id,
      label: department.name,
    }));
  }, [departmentList]);
  const positionOptions = useMemo(() => {
    const positions = positionList || [];
    return positions.map((position: Position) => ({
      value: position.id,
      label: position.name,
    }));
  }, [positionList]);
  const subjectOptions = useMemo(() => {
    const subjects = subjectList || [];
    return subjects.map((subject: Subject) => ({
      value: subject.id,
      label: subject.subjectName,
    }));
  }, [subjectList]);

  useEffect(() => {
    setTitle("Employee");
  }, []);

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    try {
      setOpenOverlayLoading(true);
      const reqData: CreateEmployeeReq = {
        employeeCode: formData.employeeCode,
        name: formData.name,
        nrc: formData.nrc,
        phone: formData.phone,
        joinDate: formData.joinDate,
        status: formData.status as "Active" | "Inactive",
        gender: formData.gender.toLowerCase() as "male" | "female",
        dob: formData.dob,
        cityId: formData.city.value,
        townshipId: formData.township.value,
        address: formData.address,
        departmentId: formData.department.value,
        positionId: formData.position.value,
        subjectId: formData.subject?.value,
        employeeType: formData.employeeType as
          | "teacher"
          | "employee"
          | "driver",
        qualification:
          formData.employeeType === "teacher"
            ? (formData.qualification ?? undefined)
            : undefined,
        driverLicenseNo:
          formData.employeeType === "driver"
            ? (formData.driverLicenseNo ?? undefined)
            : undefined,
        driverLicenseExpireDate:
          formData.employeeType === "driver"
            ? (formData.driverLicenseExpireDate ?? undefined)
            : undefined,
      };
      const res = await EmployeeAPI.create(reqData);
      await mutate("/api/employees");
      setSnackbar({
        open: true,
        text: res.message || "Employee is successfully created.",
        type: "success",
      });
      reset();
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to create Employee.",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };
  return (
    <Box sx={{ height: "100%", overflowY: "auto" }}>
      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={1.5}>
          <Box>
            <Typography
              variant="h4"
              component="h1"
              gutterBottom
              sx={{ fontSize: 16, fontWeight: 500 }}
            >
              Add a new employee
            </Typography>
          </Box>
          <FormRow>
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <FormTextInput
                  name="employeeCode"
                  control={control}
                  label="Employee Code"
                />
              </Box>
            </FormFieldContainer>
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <FormTextInput name="name" control={control} label="Name" />
              </Box>
            </FormFieldContainer>
          </FormRow>
          <FormRow>
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <FormTextInput name="nrc" control={control} label="NRC No." />
              </Box>
            </FormFieldContainer>
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <FormTextInput
                  name="phone"
                  control={control}
                  label="Contact Phone No."
                />
              </Box>
            </FormFieldContainer>
          </FormRow>
          <FormRow>
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <FormDatePicker
                  name="joinDate"
                  control={control}
                  label="Joined Date"
                />
              </Box>
            </FormFieldContainer>
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <FormReadOnlyInput label="Status" value="Active" />
              </Box>
            </FormFieldContainer>
          </FormRow>
          <FormRow>
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <Controller
                  name="gender"
                  control={control}
                  defaultValue="Male"
                  render={({ field, fieldState }) => {
                    const showError = !!fieldState.error;
                    return (
                      <FormControl component="fieldset" error={showError}>
                        <FormLabel component="legend">Gender</FormLabel>
                        <RadioGroup
                          row
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(e.target.value)}
                        >
                          <FormControlLabel
                            value="Male"
                            control={<Radio />}
                            label="Male"
                          />
                          <FormControlLabel
                            value="Female"
                            control={<Radio />}
                            label="Female"
                          />
                        </RadioGroup>
                        {showError && (
                          <FormHelperText>
                            {fieldState.error?.message}
                          </FormHelperText>
                        )}
                      </FormControl>
                    );
                  }}
                />
              </Box>
            </FormFieldContainer>
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <FormDatePicker
                  name="dob"
                  control={control}
                  label="Date Of Birth"
                />
              </Box>
            </FormFieldContainer>
          </FormRow>
          <FormRow>
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <FormAutocomplete
                  name="city"
                  control={control}
                  label="City"
                  placeholder="please choose city"
                  options={cityOptions}
                  getOptionLabel={(option) => option.label}
                  isOptionEqualToValue={(option, value) =>
                    option.value == value?.value
                  }
                />
              </Box>
            </FormFieldContainer>
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <FormAutocomplete
                  name="township"
                  control={control}
                  label="Township"
                  placeholder="please choose township"
                  options={townshipOptions}
                  getOptionLabel={(option) => option.label}
                  isOptionEqualToValue={(option, value) =>
                    option.value == value?.value
                  }
                />
              </Box>
            </FormFieldContainer>
          </FormRow>
          <FormFieldContainer>
            <Box sx={{ width: "calc(300px * 2 + 12px)" }}>
              <FormTextInput
                name="address"
                control={control}
                label="Address"
                multiline
              />
            </Box>
          </FormFieldContainer>
          <FormRow>
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <FormAutocomplete
                  name="department"
                  control={control}
                  label="Department"
                  placeholder="please choose department"
                  options={departmentOptions}
                  getOptionLabel={(option) => option.label}
                  isOptionEqualToValue={(option, value) =>
                    option.value == value?.value
                  }
                />
              </Box>
            </FormFieldContainer>
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <FormAutocomplete
                  name="position"
                  control={control}
                  label="Position"
                  placeholder="please choose position"
                  options={positionOptions}
                  getOptionLabel={(option) => option.label}
                  isOptionEqualToValue={(option, value) =>
                    option.value == value?.value
                  }
                />
              </Box>
            </FormFieldContainer>
          </FormRow>
          <FormRow>
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <FormSelector
                  name="employeeType"
                  control={control}
                  label="Employee Type"
                  options={EMPLOYEE_TYPES}
                />
              </Box>
            </FormFieldContainer>
            {employeeType === "teacher" && (
              <FormFieldContainer>
                <Box sx={{ width: 300 }}>
                  <FormTextInput
                    name="qualification"
                    control={control}
                    label="Qualification"
                  />
                </Box>
              </FormFieldContainer>
            )}
          </FormRow>
          {employeeType === "teacher" && (
            <FormFieldContainer>
              <Box sx={{ width: 300 }}>
                <FormAutocomplete
                  name="subject"
                  control={control}
                  label="Subjects"
                  placeholder="please choose subjects"
                  options={subjectOptions}
                  getOptionLabel={(option) => option.label}
                  isOptionEqualToValue={(option, value) =>
                    option.value == value?.value
                  }
                />
              </Box>
            </FormFieldContainer>
          )}
          {employeeType === "driver" && (
            <FormRow>
              <FormFieldContainer>
                <Box sx={{ width: 300 }}>
                  <FormTextInput
                    name="driverLicenseNo"
                    control={control}
                    label="License No."
                  />
                </Box>
              </FormFieldContainer>
              <FormFieldContainer>
                <Box sx={{ width: 300 }}>
                  <FormDatePicker
                    name="driverLicenseExpireDate"
                    control={control}
                    label="License Expiry"
                  />
                </Box>
              </FormFieldContainer>
            </FormRow>
          )}
          <Stack direction="row" spacing={2} justifyContent="flex-start">
            <SaveButton type="submit" />
            <CancelButton onClick={() => router.back()} />
          </Stack>
        </Stack>
      </Box>
      {openOverlayLoading && <OverlayLoading />}
      <ErrorMessage
        open={errMsg.open}
        error={errMsg.error}
        title={errMsg.title}
        onClose={() => setErrMsg({ open: false })}
      />
      <SnackbarMessage
        snackbar={snackbar}
        handleOnClose={() => setSnackbar({ open: false })}
      />
    </Box>
  );
}
