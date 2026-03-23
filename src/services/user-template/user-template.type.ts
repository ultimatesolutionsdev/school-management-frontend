import { SchoolFunction } from "@/types/school-function";
import { UserRole } from "@/types/user-role";
import { UserTemplate } from "@/types/user-template";

export type CreateUserTemplateReq = {
  name: string;
  userRoleId: number;
  school_function_ids: number[];
};

export type UpdateUserTemplateReq = {
  name: string;
  userRoleId: number;
  school_function_ids: number[];
};
export type GetUserTemplateListRes = (UserTemplate & {
  userRole: UserRole;
  school_function_ids: SchoolFunction[];
})[];

export type GetUserTemplateDetailRes = UserTemplate & {
  userRole: UserRole;
  schoolFunctions: SchoolFunction[];
};
