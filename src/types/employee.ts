export interface Employee {
  id: number;
  employeeCode: string;
  name: string;
  nrc: string;
  phone: string;
  joinDate: string;
  status: "Active" | "Inactive";
  gender: "Male" | "Female";
  dob: string;
  cityId: number;
  townshipId: number;
  address: string;
  departmentId: number;
  subjectId: number | null;
  positionId: number;
  employeeType: "teacher" | "employee" | "driver";
  qualification: string;
  driverLicenseNo: string;
  driverLicenseExpireDate: string;
  createdAt: string;
  updatedAt: string;
}
