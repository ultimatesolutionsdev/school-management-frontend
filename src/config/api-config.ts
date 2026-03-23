const MODE: string = "uat"; // development , production , uat
const DEV_API_BASE_URL = "http://localhost:3000/api";
const UAT_API_BASE_URL = "https://smapi.ultimatesolutionmyanmar.com/api";
const PRO_API_BASE_URL = "https://smapi.ultimatesolutionmyanmar.com/api";

export const API_BASE_URL =
  MODE == "development"
    ? DEV_API_BASE_URL
    : MODE == "uat"
      ? UAT_API_BASE_URL
      : MODE == "production"
        ? PRO_API_BASE_URL
        : DEV_API_BASE_URL;
