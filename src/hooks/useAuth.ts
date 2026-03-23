import { useSession, signIn, signOut } from "next-auth/react";
import { useEffect, useState } from "react";

interface AuthUser {
  username: string;
  id: number;
  email: string;
  role: string;
  userTemplate: any;
}

const useAuth = () => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const { data: session, status } = useSession();

  useEffect(() => {
    if (session?.user) {
      setUser(session.user as AuthUser);
    } else {
      setUser(null);
    }
  }, [session]);

  const login = async (
    username: string,
    password: string,
  ): Promise<boolean> => {
    try {
      const result = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });

      return !!result?.ok;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await signOut({ redirect: false });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return { status, user, login, logout };
};

export default useAuth;
