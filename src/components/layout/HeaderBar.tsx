"use client";
import { useState } from "react";
import Image from "next/image";
import { LogoutConfirmation } from "@/components/core/confirmation";
import useAuth from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useHeader } from "@/contexts";
import { ErrorHandler } from "@/utils/ErrorHandler";
import { IconButton } from "../buttons";

type HeaderBarProps = {
  openSideMenu?: () => void;
};

const OPTIONS = [
  { label: "Profile", key: "profile", icon: "icons/user.png" },
  {
    label: "Change Password",
    key: "change_password",
    icon: "icons/change_pass.png",
  },
  { label: "Logout", key: "logout", icon: "icons/logout.png" },
];

export default function HeaderBar({ openSideMenu }: HeaderBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { title } = useHeader();
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogOut = async () => {
    try {
      setLogoutConfirm(false);
      setLoading(true);
      await logout();
      router.replace("/login");
    } catch (err) {
      ErrorHandler(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-between h-16 px-4 bg-white border-b border-gray-200">
      <div className="flex items-center space-x-2">
        <IconButton
          onClick={openSideMenu}
          icon={
            <Image src="/icons/menu.png" alt="menu" width={20} height={20} />
          }
        />
        <span className="text-lg font-semibold">{title}</span>
      </div>

      <div className="flex items-center space-x-4">
        <Image
          src="/icons/notification.png"
          alt="notif"
          width={20}
          height={20}
        />
        <Image src="/icons/user.png" alt="user" width={20} height={20} />

        <div className="relative">
          <button
            className="flex items-center space-x-1 cursor-pointer"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="text-black font-medium">sandy</span>
            <Image
              src="/icons/down-arrow.png"
              width={16}
              height={16}
              alt="down"
            />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded shadow-lg z-10">
              {OPTIONS.map((option) => (
                <button
                  key={option.key}
                  className="flex items-center px-4 py-2 w-full hover:bg-gray-100"
                  onClick={() => {
                    setMenuOpen(false);
                    if (option.key === "logout") setLogoutConfirm(true);
                  }}
                >
                  <Image
                    src={`/${option.icon}`}
                    width={17}
                    height={17}
                    alt={option.label}
                  />
                  <span className="ml-2 text-sm">{option.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {logoutConfirm && (
        <LogoutConfirmation
          open={logoutConfirm}
          handleOnClose={() => setLogoutConfirm(false)}
          handleLogout={handleLogOut}
        />
      )}
    </div>
  );
}
