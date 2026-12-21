import axios from "axios";
import { CLIENT_ID, CLIENT_ID_HEADER } from "@/lib/realtime/client-id";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, ""),
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    [CLIENT_ID_HEADER]: CLIENT_ID,
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      typeof window !== "undefined" &&
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      window.location.pathname !== "/login"
    ) {
      window.location.replace("/login");
    }
    return Promise.reject(error);
  }
);

export default api;
