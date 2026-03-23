import { Employee } from "./employee";

export default interface LoginUser extends Employee {
  access_token: string;
}
