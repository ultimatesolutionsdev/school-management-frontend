import { UserRole } from "@/types/user-role";

export type CreateUserRolesReq = {
  name: string;
};
export type UpdateUserRolesReq = {
  name: string;
};
export type GetUserRolesListRes = UserRole[];
export type GetUserRolesDetailRes = UserRole;
