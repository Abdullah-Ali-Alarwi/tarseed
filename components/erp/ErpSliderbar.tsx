"use client";

import icon from "@/public/navicon2.png";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import "../nav.css";

import {
  FiHome,
  FiShoppingCart,
  FiShoppingBag,
  FiUsers,
  FiDollarSign,
  FiFileText,
  FiBriefcase,
  FiSettings,
  FiUser,
  FiClock,
  FiLogOut,
  FiTruck,
  FiPackage,
  FiKey,
} from "react-icons/fi";

export default function Sidebar() {
  const pathname = usePathname();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [role, setRole] = useState("");
  const [userName, setUserName] = useState("");

  // قراءة بيانات المستخدم
  useEffect(() => {
    const cookies = Object.fromEntries(
      document.cookie
        .split("; ")
        .filter(Boolean)
        .map((item) => {
          const [key, ...value] = item.split("=");
          return [key, value.join("=")];
        }),
    );

    setRole(cookies.role || "");

    try {
      setUserName(decodeURIComponent(cookies.username || ""));
    } catch {
      setUserName(cookies.username || "");
    }
  }, []);

  // تحديث الساعة
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // تسجيل الخروج
  const logout = () => {
    ["token", "type", "username", "role"].forEach((key) => {
      document.cookie = `${key}=; path=/; max-age=0; SameSite=Lax`;
    });

    localStorage.removeItem("authUser");
    localStorage.removeItem("authRole");
    localStorage.removeItem("erp-sidebar-open-menu");

    window.location.replace("/login");
  };

  // الأقسام الرئيسية
  const menus = [
    {
      title: "الرئيسية",
      url: "/erp",
      icon: FiHome,
    },
    {
      title: "المشتريات",
      url: "/erp/purchases",
      icon: FiShoppingBag,
    },
    {
      title: "الموردون",
      url: "/erp/suppliers",
      icon: FiTruck,
    },
    {
      title: "المبيعات",
      url: "/erp/sales",
      icon: FiShoppingCart,
    },
    {
      title: "العملاء",
      url: "/erp/customers",
      icon: FiUsers,
    },
    {
      title: "المخزون",
      url: "/erp/inventory",
      icon: FiBriefcase,
    },
    {
      title: "المنتجات",
      url: "/erp/products",
      icon: FiPackage,
    },
    {
      title: "المستخدمون",
      url: "/erp/users",
      icon: FiUsers,
    },
    {
      title: "المحاسبة",
      url: "/erp/accounting",
      icon: FiDollarSign,
    },
    {
      title: "التقارير",
      url: "/erp/reports",
      icon: FiFileText,
    },
    {
      title: "الإعدادات",
      url: "/erp/tools",
      icon: FiSettings,
    },
  ];

  // صلاحيات عرض الأقسام
  const visibleMenus =
    role.toLowerCase() === "owner"
      ? menus
      : menus.filter((menu) => menu.title === "المشتريات");

  // رابط تغيير كلمة المرور يظهر لجميع المستخدمين
  const accountMenus = [
    {
      title: "تغيير كلمة المرور",
      url: "/change-password",
      icon: FiKey,
    },
  ];

  // الرابط النشط
  const isLinkActive = (url: string) => {
    if (url === "/erp") {
      return pathname === "/erp" || pathname === "/erp/dashboard";
    }

    return pathname === url || pathname.startsWith(`${url}/`);
  };

  // التاريخ والوقت
  const date = currentTime.toLocaleDateString("ar-YE");

  const time = currentTime.toLocaleTimeString("ar-YE", {
    hour: "2-digit",
    minute: "2-digit",
  });

  // تصميم الرابط
  const renderMenu = (
    menu: (typeof menus)[number] | (typeof accountMenus)[number],
  ) => {
    const Icon = menu.icon;
    const active = isLinkActive(menu.url);

    return (
      <Link
        href={menu.url}
        key={menu.url}
        className={`
          flex w-full shrink-0 items-center gap-2 sm:gap-3
          rounded-lg p-2.5 sm:p-3
          text-right text-xs sm:text-sm
          transition-all duration-200
          ${
            active
              ? "bg-[#203850] font-bold text-white shadow-sm"
              : "text-gray-300 hover:bg-[#203850] hover:text-white"
          }
        `}
      >
        <Icon className="shrink-0" size={18} />
        <span className="flex-1 truncate">{menu.title}</span>
      </Link>
    );
  };

  return (
    <aside
      className="
        fixed top-0 right-0 z-40
        flex h-[100dvh]
        w-56 max-w-[82vw] sm:w-60 lg:w-64
        flex-col overflow-hidden
        bg-[#0E1F33]
        p-3 sm:p-4
        text-white
      "
      dir="rtl"
    >
      {/* Logo */}
      <div className="mb-5 sm:mb-8 flex shrink-0 items-center justify-center">
        <Image
          src={icon}
          alt="Logo"
          width={60}
          height={60}
          className="h-12 w-12 sm:h-14 sm:w-14 lg:h-[60px] lg:w-[60px] object-contain"
        />
      </div>

      {/* Main Navigation */}
      <nav className="hide-scrollbar flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
        {/* Main Sections */}
        {visibleMenus.map(renderMenu)}

        {/* Divider */}
        <div className="mx-2 my-2 border-t border-[#36536F]" />

        {/* Account Sections */}
        {accountMenus.map(renderMenu)}

        {/* Logout */}
        <button
          type="button"
          onClick={logout}
          title="تسجيل الخروج"
          className="
            mt-3 flex w-full shrink-0
            items-center justify-between
            rounded-lg p-2.5 sm:p-3
            text-xs sm:text-sm
            text-red-400
            transition-colors
            hover:bg-red-500 hover:text-white
          "
        >
          <span>تسجيل الخروج</span>
          <FiLogOut size={18} />
        </button>
      </nav>

      {/* User Information */}
      <div className="mt-3 shrink-0 border-t border-[#36536F] pt-3">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-2 text-gray-300">
          {/* Username */}
          <div className="flex min-w-0 flex-1 items-center gap-1">
            <FiUser className="shrink-0" size={14} />

            <span className="truncate text-[11px] sm:text-xs">{userName}</span>
          </div>

          {/* Date */}
          <span className="whitespace-nowrap text-[10px] sm:text-xs">
            {date}
          </span>

          {/* Time */}
          <div className="flex shrink-0 items-center gap-1">
            <FiClock size={12} />

            <span className="text-[10px] sm:text-xs" dir="ltr">
              {time}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
