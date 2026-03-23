import { Employee, APIActionResponse, Subject } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateEmployeeReq,
  GetEmployeeDetailRes,
  GetEmployeeListRes,
  UpdateEmployeeReq,
} from "./employee.type";

export const EmployeeAPI = {
  getList: async (): Promise<GetEmployeeListRes> => {
    const res = await apiClient.get<GetEmployeeListRes>("/employees");
    return res.data;
  },
  getSubjects: async (): Promise<Subject[]> => {
    const res = await apiClient.get<Subject[]>("/subjects");
    return res.data;
  },
  getById: async (id: number): Promise<GetEmployeeDetailRes> => {
    const res = await apiClient.get<GetEmployeeDetailRes>(`/employees/${id}`);
    return res.data;
  },
  create: async (reqData: CreateEmployeeReq): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>("/employees", reqData);
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateEmployeeReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/employees/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(`/employees/${id}`);
    return res.data;
  },
};
