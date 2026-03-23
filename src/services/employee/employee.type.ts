import { City, Department, Employee, Position, Subject } from "@/types";

export type CreateEmployeeReq = {
  employeeCode: string;
  name: string;
  nrc: string;
  phone: string;
  joinDate: string;
  status: "Active" | "Inactive";
  gender: "male" | "female";
  dob: string;
  cityId: number;
  townshipId: number;
  address: string;
  departmentId: number;
  positionId: number;
  subjectId?: number | null;
  employeeType: "teacher" | "employee" | "driver";
  qualification?: string | null;
  driverLicenseNo?: string | null;
  driverLicenseExpireDate?: string | null;
};

export type UpdateEmployeeReq = {
  employeeCode: string;
  name: string;
  nrc: string;
  phone: string;
  joinDate: string;
  status: "Active" | "Inactive";
  gender: "male" | "female";
  dob: string;
  subjectId?: number | null;
  cityId: number;
  townshipId: number;
  address: string;
  departmentId: number;
  positionId: number;
  employeeType: "teacher" | "employee" | "driver";
  qualification?: string | null;
  driverLicenseNo?: string | null;
  driverLicenseExpireDate?: string | null;
};

export type GetEmployeeListRes = (Employee & {
  city: City | null;
  township: City | null;
  department: Department | null;
  position: Position | null;
})[];

export type GetEmployeeDetailRes = Employee & {
  city: City | null;
  township: City | null;
  department: Department | null;
  position: Position | null;
};
