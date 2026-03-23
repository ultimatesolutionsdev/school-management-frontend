"use client";
import { ReactNode, useEffect, useState } from "react";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import NavLayout from "./NavLayout";
// add imports
import { usePathname, useRouter } from "next/navigation";
import { OverlayLoading } from "@/components";
import useAuth from "@/hooks/useAuth";

interface Props {
  children: ReactNode;
}

const AppLayout = ({ children }: Props) => {
  const [mounted, setMounted] = useState(false);
  // add auth and router related code
  const pathname = usePathname();
  const { status } = useAuth();
  const router = useRouter();

  // redirect to login if unauthenticated
  useEffect(() => {
    if (status === "unauthenticated" && pathname !== "/login") {
      router.replace("/login");
    }
  }, [status, pathname, router])
  //

  useEffect(() => setMounted(true), []);
  if (!mounted) return <div style={{ minHeight: "100vh" }} />;
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      {/* // add conditional rendering based on auth status and pathname */}
      <div>
        {pathname !== "/login" ? (
          status === "authenticated" ? (
            <NavLayout>{children}</NavLayout>
          ) : (
            <OverlayLoading />
          )
        ) : (
          children
        )}
      </div>
    </LocalizationProvider>
  );
};

export default AppLayout;
