import { DefaultSession } from "next-auth";
import { LoginResponse } from "@/services/auth";

declare module "next-auth" {
  interface Session {
    user: LoginResponse["user"] & DefaultSession["user"];
    access_token?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    access_token?: string;
    user?: LoginResponse["user"];
  }
}
