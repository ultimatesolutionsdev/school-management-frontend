"use client";
import { useState, useMemo } from "react";
import Image from "next/image";
import { SIDE_MENUS } from "@/data/SideMenuData";
import SideMenuItem from "./SideMenuItem";
import { Button } from "../ui/button";

interface SideMenuProps {
  open?: boolean;
  closeSideMenu?: () => void;
}

export default function SideMenu({
  open = false,
  closeSideMenu,
}: SideMenuProps) {
  const [openMenu, setOpenMenu] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState("");

  const filteredMenus = useMemo(() => SIDE_MENUS, [search]);

  return (
    <div
      className={`fixed inset-y-0 left-0 z-50 w-72 bg-blue-700 transform transition-transform ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Logo */}
      <div className="mx-auto w-fit mt-4 mb-2">
        <Image src="/images/app-logo.png" alt="logo" width={200} height={80} />
      </div>

      {/* Search */}
      <input
        type="text"
        className="w-full px-4 py-2 mb-2 rounded border border-gray-300"
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Menu Items */}
      <div className="overflow-auto max-h-[65vh] px-2">
        {filteredMenus.map((menu, index) => (
          <SideMenuItem
            key={index}
            menu={menu}
            openMenu={openMenu}
            handleToggle={(label) =>
              setOpenMenu((prev) => ({ ...prev, [label]: !prev[label] }))
            }
            onClickSubMenu={closeSideMenu}
          />
        ))}
      </div>

      {/* Collapse Button */}
      <Button
        className="flex items-center gap-3 mt-auto mb-4 px-4 py-2 w-full bg-transparent"
        onClick={closeSideMenu}
      >
        <Image
          src="/icons/sidemenu/collapse.png"
          alt="collapse"
          width={20}
          height={20}
        />
        <span className="text-black">Collapse</span>
      </Button>
    </div>
  );
}
