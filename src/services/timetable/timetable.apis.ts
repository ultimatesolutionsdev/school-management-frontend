import { APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateTimetableReq,
  GetTeachingPeriodByAcademicYear_Grade,
  GetTimetableDetailRes,
  GetTimetableListRes,
  UpdateTimetableReq,
} from "./timetable.types";

export const TimetableAPI = {
  getList: async (): Promise<GetTimetableListRes> => {
    const res = await apiClient.get<GetTimetableListRes>("/timetables");
    return res.data;
  },

  getById: async (id: number): Promise<GetTimetableDetailRes> => {
    const res = await apiClient.get<GetTimetableDetailRes>(`/timetables/${id}`);
    return res.data;
  },

  create: async (reqData: CreateTimetableReq): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>("/timetables", reqData);
    return res.data;
  },

  update: async (
    id: number,
    reqData: UpdateTimetableReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/timetables/${id}`,
      reqData,
    );
    return res.data;
  },

  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(`/timetables/${id}`);
    return res.data;
  },

  getTeachingTimePeriodByAcademicYear_Grade: async (
    academicYearId: number,
    gradeId: number,
  ): Promise<GetTeachingPeriodByAcademicYear_Grade> => {
    const res = await apiClient.get<GetTeachingPeriodByAcademicYear_Grade>(
      `teaching-time-periods/academic-year/${academicYearId}/grade/${gradeId}`,
    );
    return res.data;
  },
};
