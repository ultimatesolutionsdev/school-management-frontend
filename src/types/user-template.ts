import { SchoolFunction } from "./school-function";
import { UserRole } from "./user-role";

export type UserTemplate = {
  id: number;
  name: string;
  userRoleId: UserRole;
  userTemplateFunctions: SchoolFunction;
};
