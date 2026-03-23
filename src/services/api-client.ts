import axios, { AxiosError, AxiosRequestHeaders } from "axios";
import { API_BASE_URL } from "@/config/api-config";
// import { getSession, signOut } from "next-auth/react";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

// apiClient.interceptors.request.use(async (request) => {
//   if (!isAccessTokenAttachedToAxiosDefaults()) {
//     await setAccessTokenOnRequestAndAsAxiosDefaults(request);
//   }
//   return request;
// });

apiClient.interceptors.request.use(async (request) => {
  try {
    // const session = await getSession();
    // if (session?.user?.access_token) {
    //   if (!request.headers) request.headers = {} as AxiosRequestHeaders;
    //   request.headers.Authorization = `Bearer ${session.user.access_token}`;
    // } else {
    //   if (request.headers?.Authorization) delete request.headers.Authorization;
    // }
  } catch (err) {
    console.error("Error getting session:", err);
  }
  return request;
});
apiClient.interceptors.response.use(
  function (response) {
    // Any status code that lie within the range of 2xx cause this function to
    // Do something with response data
    return response;
  },
  async function (error: AxiosError) {
    // Any status codes that falls outside the range of 2xx cause this function to
    // Do something with response error
    if (error.response) {
      if (error.response.status === 401) {
        try {
          // await signOut({
          //   redirect: false,
          // });
          // unsetAccessTokenAttachedToAxiosDefaults();
          // window.location.href = "/login";
        } catch (error) {
          console.log(error);
        }
      }
    }
    return Promise.reject(error);
  },
);

// const isAccessTokenAttachedToAxiosDefaults = () => {
//   const authHeader = apiClient.defaults.headers.common["Authorization"];
//   if (authHeader === null || authHeader === undefined || authHeader === "") return false;
//   else return true;
// };

// const setAccessTokenOnRequestAndAsAxiosDefaults = async (request: AxiosRequestConfig) => {
//   const session = await getSession();
//   if (session) {
//     const AuthHeaderValue = `Bearer ${session?.user?.access_token}`;
//     if (!request.headers) request.headers = {};
//     request.headers.Authorization = AuthHeaderValue;
//     apiClient.defaults.headers.common["Authorization"] =
//       AuthHeaderValue; /* NOTE - This is to prevent calling getSession() again and again for each request.
//                                     Because getSession() internally calls api/auth/session, which would be very expensive to do
//                                     for each request to our backend [Call to this API was consuming around 10% of our bandwidth provided to us by vercel].
//                                     It will not only lead to increase in costs but also increase time to perform each request as
//                                     we have to every-time make a remote call to /api/auth/session. */
//   }
// };

// export const unsetAccessTokenAttachedToAxiosDefaults = () => {
//   delete apiClient.defaults.headers.common["Authorization"];
// };
