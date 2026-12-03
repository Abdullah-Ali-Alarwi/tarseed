"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import {
  FiActivity,
  FiBarChart2,
  FiCreditCard,
  FiDollarSign,
  FiHome,
  FiMenu,
  FiPackage,
  FiPieChart,
  FiShoppingBag,
  FiTruck,
  FiUsers,
  FiX,
  FiTrash2,
  FiKey,
} from "react-icons/fi";

export default function TopNave() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  /* =====================================================
     روابط القائمة
  ===================================================== */
  const links = [
    {
      name: "الرئيسية",
      path: "/",
      icon: <FiHome />,
    },
    {
      name: "لوحة التحكم",
      path: "/dashboard",
      icon: <FiBarChart2 />,
    },
    {
      name: "المبيعات",
      path: "/sales",
      icon: <FiShoppingBag />,
    },
    {
      name: "المشتريات",
      path: "/purchases",
      icon: <FiTruck />,
    },
    {
      name: "المخزون",
      path: "/inventory",
      icon: <FiPackage />,
    },
    {
      name: "العملاء",
      path: "/customers",
      icon: <FiUsers />,
    },
    {
      name: "الموردون",
      path: "/suppliers",
      icon: <FiUsers />,
    },
    {
      name: "المحاسبة",
      path: "/accounting",
      icon: <FiDollarSign />,
    },
    {
      name: "الحسابات",
      path: "/accounting/accounts",
      icon: <FiCreditCard />,
    },
    {
      name: "التقارير",
      path: "/reports",
      icon: <FiPieChart />,
    },
    {
      name: "تغيير كلمة المرور",
      path: "/change-password",
      icon: <FiKey />,
    },
  ];

  /* =====================================================
     الرابط النشط
  ===================================================== */
  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === "/";
    }

    if (path === "/accounting/accounts") {
      return pathname === "/accounting/accounts";
    }

    if (path === "/accounting") {
      return (
        pathname === "/accounting" ||
        (pathname.startsWith("/accounting/") &&
          pathname !== "/accounting/accounts")
      );
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  };

  /* =====================================================
     إغلاق القائمة
  ===================================================== */
  const closeMenu = () => {
    setMenuOpen(false);
  };

  /* =====================================================
     مسح البيانات
  ===================================================== */
  const handleClearStorage = () => {
    toast("تأكيد مسح البيانات", {
      description:
        "سيتم حذف جميع البيانات المحفوظة في هذا المتصفح، ولا يمكن التراجع عن هذا الإجراء.",

      action: {
        label: "مسح البيانات",
        onClick: () => {
          try {
            localStorage.clear();

            setMenuOpen(false);

            toast.success("تم مسح جميع بيانات النظام");

            setTimeout(() => {
              window.location.href = "/";
            }, 700);
          } catch (error) {
            console.error("حدث خطأ أثناء مسح البيانات:", error);
            toast.error("تعذر مسح البيانات");
          }
        },
      },

      cancel: {
        label: "إلغاء",
        onClick: () => {},
      },

      duration: 10000,
    });
  };

  return (
    <>
      {/* =================================================
          الشريط العلوي للموبايل
      ================================================= */}
      <header
        className="
          fixed
          top-0
          left-0
          right-0
          z-50
          h-14
          bg-[#0E1F33]
          text-white
          shadow-lg
          lg:hidden
        "
      >
        <div className="flex h-full items-center justify-between px-3 sm:px-4">
          {/* اسم النظام */}
          <div className="flex min-w-0 items-center gap-2">
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-lg
                bg-white/10
              "
            >
              <FiActivity className="text-lg" />
            </div>

            <div className="truncate text-xs font-bold sm:text-sm">
              نظام الإدارة المحاسبية
            </div>
          </div>

          {/* زر القائمة */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-lg
              bg-white/10
              text-xl
              transition
              hover:bg-white/20
            "
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </header>

      {/* =================================================
          الخلفية عند فتح القائمة
      ================================================= */}
      <div
        onClick={closeMenu}
        className={`
          fixed
          inset-0
          z-40
          bg-black/40
          transition-opacity
          duration-300
          lg:hidden

          ${
            menuOpen
              ? "visible opacity-100"
              : "invisible pointer-events-none opacity-0"
          }
        `}
      />

      {/* =================================================
          القائمة المنسدلة
      ================================================= */}
      <aside
        className={`
          fixed
          top-14
          left-0
          right-0
          z-50
          max-h-[calc(100dvh-3.5rem)]
          overflow-y-auto
          overscroll-contain
          bg-[#0E1F33]
          text-white
          shadow-2xl
          transition-all
          duration-300
          ease-in-out
          lg:hidden

          ${
            menuOpen
              ? "visible translate-y-0 opacity-100"
              : "invisible -translate-y-[110%] opacity-0"
          }
        `}
      >
        <div className="p-3 sm:p-4">
          {/* =================================================
              روابط النظام
          ================================================= */}
          <nav
            className="
              grid
              grid-cols-2
              gap-2
              sm:grid-cols-3
              md:grid-cols-4
            "
          >
            {links.map((link) => {
              const active = isActive(link.path);

              return (
                <Link
                  key={link.path}
                  href={link.path}
                  onClick={closeMenu}
                  className={`
                    flex
                    min-h-[70px]
                    min-w-0
                    flex-col
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    border
                    px-2
                    py-3
                    text-center
                    transition-all
                    duration-200

                    max-[360px]:min-h-[62px]
                    max-[360px]:flex-row
                    max-[360px]:justify-start
                    max-[360px]:gap-2
                    max-[360px]:px-3

                    ${
                      active
                        ? "border-white/30 bg-white text-[#0E1F33] shadow-md"
                        : "border-white/10 bg-white/5 text-white hover:bg-white/10"
                    }
                  `}
                >
                  {/* الأيقونة */}
                  <span
                    className={`
                      flex
                      h-9
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      text-xl

                      ${
                        active
                          ? "bg-[#0E1F33] text-white"
                          : "bg-white/10 text-white"
                      }
                    `}
                  >
                    {link.icon}
                  </span>

                  {/* اسم الرابط */}
                  <span className="min-w-0 break-words text-xs font-semibold sm:text-sm">
                    {link.name}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* =================================================
              مسح البيانات
          ================================================= */}
          <div className="mt-4">
            <button
              type="button"
              onClick={handleClearStorage}
              className="
                flex
                min-h-11
                w-full
                items-center
                justify-center
                gap-2
                rounded-xl
                border
                border-red-400/30
                bg-red-500/10
                px-4
                py-3
                text-xs
                font-semibold
                text-red-200
                transition
                hover:bg-red-500/20
                sm:text-sm
              "
            >
              <FiTrash2 size={17} />

              <span>مسح جميع البيانات</span>
            </button>
          </div>

          {/* =================================================
              معلومات الشركة
          ================================================= */}
          <div className="mt-5 border-t border-white/10 pt-4">
            <div className="rounded-xl bg-white/5 p-4 text-center">
              <div className="text-sm font-bold">شركة الجابري</div>

              <div className="mt-1 text-xs text-white/70">
                للعسل والزيوت الطبيعية وخدمات العمرة
              </div>

              <div className="mt-1 text-xs text-white/60">البيضاء - اليمن</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
