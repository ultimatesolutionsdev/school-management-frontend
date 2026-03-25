"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { SIDE_MENUS } from "@/data/SideMenuData";
import SideMenuItem from "./SideMenuItem";
import { Button } from "@/components/ui/button";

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
  const router = useRouter();

  const handleToggle = (label: string) => {
    setOpenMenu((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  const filteredMenus = useMemo(() => {
    if (!search) return SIDE_MENUS;
    return SIDE_MENUS.map((menu) => {
      if (menu.subMenus) {
        const filteredSub = menu.subMenus.filter((sub) =>
          sub.label.toLowerCase().includes(search.toLowerCase()),
        );
        if (
          menu.label.toLowerCase().includes(search.toLowerCase()) ||
          filteredSub.length
        )
          return { ...menu, subMenus: filteredSub };
      } else if (menu.label.toLowerCase().includes(search.toLowerCase())) {
        return menu;
      }
      return null;
    }).filter(Boolean) as typeof SIDE_MENUS;
  }, [search]);

  return (
    <div
      className={`fixed top-0 left-0 h-screen w-72 bg-primary z-50 transition-transform ${
        open ? "translate-x-0" : "-translate-x-full"
      } flex flex-col`}
    >
      {/* Logo */}
      <div className="my-4 mx-auto w-fit">
        <Image src="/images/app-logo.png" alt="logo" width={200} height={80} />
      </div>

      {/* Search */}
      <div className="px-4 mb-2">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-3 py-2 rounded border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Menu Items */}
      <div className="flex-1 overflow-auto px-2">
        {filteredMenus.map((menu, idx) => (
          <SideMenuItem
            key={idx}
            menu={menu}
            handleToggle={handleToggle}
            openMenu={openMenu}
            onClickSubMenu={closeSideMenu}
          />
        ))}
      </div>

      {/* Collapse Button */}
      <div className="px-4 mb-4">
        <Button
          variant="ghost"
          className="flex items-center gap-3 w-full justify-start"
          onClick={closeSideMenu}
        >
          <Image
            src="/icons/sidemenu/collapse.png"
            alt="Collapse Icon"
            width={20}
            height={20}
          />
          <span className="text-black text-sm">Collapse</span>
        </Button>
      </div>
    </div>
  );
}
