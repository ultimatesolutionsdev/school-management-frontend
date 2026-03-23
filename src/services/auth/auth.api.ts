import { apiClient } from "../api-client";
import { LoginRequest, LoginResponse } from "./auth.type";

export async function login(data: LoginRequest): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>("/auth/login", data);
  return response.data;
}
export async function logout(): Promise<void> {
  return apiClient.post("/auth/logout");
}
