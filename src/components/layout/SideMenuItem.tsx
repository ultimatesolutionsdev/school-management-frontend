"use client";

import { Fragment } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SideMenuItemType } from "@/types";
import Image from "next/image";

interface SideMenuItemProps {
  menu: SideMenuItemType;
  openMenu?: Record<string, boolean>;
  handleToggle: (label: string) => void;
  onClickSubMenu?: () => void;
}

export default function SideMenuItem({
  menu,
  openMenu,
  handleToggle,
  onClickSubMenu,
}: SideMenuItemProps) {
  const router = useRouter();
  const pathname = usePathname();

  const isDirectLinkActive = menu.href && pathname === menu.href;
  const isAnyChildActive =
    menu.subMenus?.some((sub) => sub.href === pathname) ?? false;
  const isParentOrChildActive = isDirectLinkActive || isAnyChildActive;

  const handleClick = (e: React.MouseEvent) => {
    if (menu.subMenus?.length) {
      e.preventDefault();
      handleToggle(menu.label);
    } else if (menu.href) {
      e.preventDefault();
      router.push(menu.href);
      onClickSubMenu?.();
    }
  };

  return (
    <Fragment key={menu.label}>
      {/* Parent / Direct link */}
      <button
        onClick={handleClick}
        className={`flex justify-between items-center w-full h-10 px-5 gap-2 rounded cursor-pointer text-base ${
          isParentOrChildActive ? "bg-white text-black" : "bg-primary text-white"
        } hover:opacity-80`}
      >
        <div className="flex items-center gap-2">
          {menu.inactiveIcon || menu.activeIcon ? (
            <Image
              src={
                isParentOrChildActive && menu.activeIcon
                  ? menu.activeIcon
                  : menu.inactiveIcon || ""
              }
              alt={menu.label}
              width={24}
              height={24}
            />
          ) : null}
          <span className="truncate">{menu.label}</span>
        </div>

        {menu.subMenus?.length && (
          <Image
            src="/icons/down-arrow.png"
            width={14}
            height={14}
            alt="dropdown"
            className={`transition-transform duration-300 ${
              openMenu?.[menu.label] ? "rotate-180" : "rotate-0"
            }`}
          />
        )}
      </button>

      {/* Submenu */}
      {menu.subMenus?.length && openMenu?.[menu.label] && (
        <div className="ml-6 flex flex-col space-y-1 mt-1">
          {menu.subMenus.map((child) => {
            const isChildActive = child.href === pathname;
            return (
              <button
                key={child.label}
                onClick={(e) => {
                  e.preventDefault();
                  router.push(child.href!);
                  onClickSubMenu?.();
                }}
                className={`w-full text-left h-8 px-4 rounded cursor-pointer text-base ${
                  isChildActive ? "bg-white text-black font-semibold" : "text-white"
                } hover:opacity-80`}
              >
                {child.label}
              </button>
            );
          })}
        </div>
      )}
    </Fragment>
  );
}