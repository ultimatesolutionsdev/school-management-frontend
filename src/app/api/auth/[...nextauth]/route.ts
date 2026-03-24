import NextAuth, { NextAuthOptions } from "next-auth";
import type { User } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import type { AxiosError } from "axios";
import { AuthAPI, LoginResponse } from "@/services/auth";

type AuthUser = LoginResponse["user"] & {
  access_token: string;
  id?: string | number;
  name?: string;
};

const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      credentials: {
        username: { type: "text", placeholder: "Enter Your UserName" },
        password: { type: "password", placeholder: "Enter Your Password" },
      },
      async authorize(credentials) {
        try {
          if (credentials?.username && credentials?.password) {
            const response = await AuthAPI.login({
              username: credentials?.username,
              password: credentials?.password,
            });
            if (!response) throw new Error("Invalid response from server");
            const user = response.user;
            const authUser: AuthUser = {
              ...user,
              access_token: response.access_token,
            };
            return authUser as unknown as User;
          }
          return null;
        } catch (error: unknown) {
          const err = error as AxiosError<{ message?: string }>;
          const message =
            err.response?.data?.message ||
            (error as Error).message ||
            "Login failed";
          throw new Error(message);
        }
      },
    }),
  ],
  callbacks: {
    session({ session, token }) {
      session.user = token.user as any;
      session.access_token = token.access_token;
      return session;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = (user as unknown as AuthUser).username;
        token.name = (user as unknown as AuthUser).username;
        token.access_token = (user as unknown as AuthUser).access_token;
        // token.user = user as unknown as AuthUser;
      }
      return token;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.JWT_SECRET,
  // ✅ Custom cookie settings
  cookies:
    process.env.NODE_ENV === "production"
      ? {
          sessionToken: {
            name: "__Secure-next-auth.session-token",
            options: {
              httpOnly: true,
              sameSite: "lax",
              path: "/",
              secure: true,
            },
          },
        }
      : undefined,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
