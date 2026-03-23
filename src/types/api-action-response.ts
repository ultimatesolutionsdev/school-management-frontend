export interface APIActionResponse<T = any> {
  id?: number;
  message: string;
  data?: T;
}
