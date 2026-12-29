"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  UserRound,
  FolderOpen,
  HeartPulse,
  Award,
  Trophy,
  BarChart3,
  CreditCard,
  Users,
  Scale,
  Building2,
  FileText,
  LogOut,
  ChevronDown,
  ClipboardCheck,
  ClipboardPenLine,
  Mail,
} from "lucide-react";

type MenuItem = {
  name: string;
  href: string;
  icon: React.ElementType;
};

type MenuSection = {
  group: string;
  items: MenuItem[];
};

/* =========================================================
   MENU CONFIGURATION
   ========================================================= */

const MENUS: Record<string, MenuSection[]> = {
  /* =======================================================
     SUPER ADMIN
     ======================================================= */

  superadmin: [
    {
      group: "Overview",
      items: [
        {
          name: "Dashboard",
          href: "/dashboard/superadmin",
          icon: LayoutDashboard,
        },
      ],
    },

    {
      group: "Members",
      items: [
        {
          name: "All Boxers",
          href: "/dashboard/admin/boxers",
          icon: Users,
        },
        {
          name: "Profile Changes",
          href: "/dashboard/admin/profile-changes",
          icon: ClipboardPenLine,
        },
        {
          name: "All Coaches",
          href: "/dashboard/admin/coaches",
          icon: UserRound,
        },
        {
          name: "Referees & Judges",
          href: "/dashboard/admin/referees",
          icon: Scale,
        },
        {
          name: "All Academies",
          href: "/dashboard/admin/academies",
          icon: Building2,
        },
      ],
    },

    {
      group: "Management",
      items: [
        {
          name: "Tournaments",
          href: "/dashboard/admin/tournaments",
          icon: Trophy,
        },
        {
          name: "Association Verification",
          href: "/dashboard/admin/tournament-history",
          icon: ClipboardCheck,
        },
        {
          name: "Documents",
          href: "/dashboard/documents",
          icon: FileText,
        },
        {
          name: "Broadcast Email",
          href: "/dashboard/association",
          icon: Mail,
        },
      ],
    },
  ],

  admin: [
    {
      group: "Overview",
      items: [
        {
          name: "Dashboard",
          href: "/dashboard/admin",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      group: "Members",
      items: [
        {
          name: "All Boxers",
          href: "/dashboard/admin/boxers",
          icon: Users,
        },
        {
          name: "Profile Changes",
          href: "/dashboard/admin/profile-changes",
          icon: ClipboardPenLine,
        },
        {
          name: "All Coaches",
          href: "/dashboard/admin/coaches",
          icon: UserRound,
        },
        {
          name: "Referees & Judges",
          href: "/dashboard/admin/referees",
          icon: Scale,
        },
        {
          name: "All Academies",
          href: "/dashboard/admin/academies",
          icon: Building2,
        },
      ],
    },
    {
      group: "Operations",
      items: [
        {
          name: "Tournaments",
          href: "/dashboard/admin/tournaments",
          icon: Trophy,
        },
        {
          name: "Association Verification",
          href: "/dashboard/admin/tournament-history",
          icon: ClipboardCheck,
        },
        {
          name: "Document Review",
          href: "/dashboard/documents",
          icon: FileText,
        },
        {
          name: "Broadcast Email",
          href: "/dashboard/association",
          icon: Mail,
        },
      ],
    },
  ],

  association: [
    {
      group: "Communications",
      items: [
        {
          name: "Broadcast Email",
          href: "/dashboard/association",
          icon: Mail,
        },
      ],
    },
  ],

  /* =======================================================
     BOXER
     ======================================================= */

  boxer: [
    {
      group: "Overview",
      items: [
        {
          name: "Dashboard",
          href: "/dashboard/boxer",
          icon: LayoutDashboard,
        },
      ],
    },

    {
      group: "My Account",
      items: [
        {
          name: "My Profile",
          href: "/dashboard/boxer#profile",
          icon: UserRound,
        },
        {
          name: "My Documents",
          href: "/dashboard/documents",
          icon: FolderOpen,
        },
        {
          name: "Medical Records",
          href: "/dashboard/medical",
          icon: HeartPulse,
        },
        {
          name: "Certificates",
          href: "/dashboard/certificates",
          icon: Award,
        },
      ],
    },

    {
      group: "Activity",
      items: [
        {
          name: "Tournaments",
          href: "/dashboard/tournament",
          icon: Trophy,
        },
        {
          name: "Rankings",
          href: "/dashboard/ranking",
          icon: BarChart3,
        },
        {
          name: "Payment Receipts",
          href: "/dashboard/payment",
          icon: CreditCard,
        },
      ],
    },
  ],

  /* =======================================================
     COACH
     ======================================================= */

  coach: [
    {
      group: "Overview",
      items: [
        {
          name: "Dashboard",
          href: "/dashboard/coach",
          icon: LayoutDashboard,
        },
      ],
    },

    {
      group: "My Account",
      items: [
        {
          name: "My Profile",
          href: "/dashboard/coach#profile",
          icon: UserRound,
        },
        {
          name: "My Documents",
          href: "/dashboard/documents",
          icon: FolderOpen,
        },
        {
          name: "My Boxers",
          href: "/dashboard/coach/boxers",
          icon: Users,
        },
        {
          name: "Certificates",
          href: "/dashboard/certificates",
          icon: Award,
        },
        {
          name: "Verify Results",
          href: "/dashboard/tournament-verification",
          icon: ClipboardCheck,
        },
      ],
    },

    {
      group: "Activity",
      items: [
        {
          name: "Tournaments",
          href: "/dashboard/tournament",
          icon: Trophy,
        },
        {
          name: "Payment Receipts",
          href: "/dashboard/payment",
          icon: CreditCard,
        },
      ],
    },
  ],

  /* =======================================================
     ACADEMY
     ======================================================= */

  academy: [
    {
      group: "Overview",
      items: [
        {
          name: "Dashboard",
          href: "/dashboard/academy",
          icon: LayoutDashboard,
        },
      ],
    },

    {
      group: "My Account",
      items: [
        {
          name: "Certificates",
          href: "/dashboard/certificates",
          icon: Award,
        },
        {
          name: "Verify Results",
          href: "/dashboard/tournament-verification",
          icon: ClipboardCheck,
        },
      ],
    },

    {
      group: "Payments",
      items: [
        {
          name: "Payment Receipts",
          href: "/dashboard/payment",
          icon: CreditCard,
        },
      ],
    },
  ],

  /* =======================================================
     REFEREE / JUDGE
     ======================================================= */

  referee_judge: [
    {
      group: "Overview",
      items: [
        {
          name: "Dashboard",
          href: "/dashboard/referee-judge",
          icon: LayoutDashboard,
        },
      ],
    },

    {
      group: "My Account",
      items: [
        {
          name: "My Profile",
          href: "/dashboard/referee-judge/profile",
          icon: UserRound,
        },
        {
          name: "My Documents",
          href: "/dashboard/referee-judge/documents",
          icon: FolderOpen,
        },
        {
          name: "Certificates",
          href: "/dashboard/referee-judge/certificates",
          icon: Award,
        },
      ],
    },

    {
      group: "Activity",
      items: [
        {
          name: "Tournaments",
          href: "/dashboard/referee-judge/tournaments",
          icon: Trophy,
        },
        {
          name: "Payment Receipts",
          href: "/dashboard/referee-judge/payments",
          icon: CreditCard,
        },
      ],
    },
  ],
};

/* =========================================================
   SIDEBAR
   ========================================================= */

export default function Sidebar({
  role: propRole,
}: {
  role?: string;
}) {
  const path = usePathname();
  const [role, setRole] = useState(propRole ?? "");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [currentHash, setCurrentHash] = useState("");

  /* =======================================================
     LOAD CURRENT USER
     ======================================================= */

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data) => {
        if (data.role) setRole(data.role);
        if (data.email) setEmail(data.email);
        if (data.name) setName(data.name);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const updateHash = () => setCurrentHash(window.location.hash);
    updateHash();
    window.addEventListener("hashchange", updateHash);

    return () => window.removeEventListener("hashchange", updateHash);
  }, [path]);

  /* =======================================================
     LOGOUT
     ======================================================= */

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Continue redirect even if request fails
    }
    window.location.href = "/login";
  }

  /* =======================================================
     ROLE
     ======================================================= */

  const normalizedRole = role.toLowerCase();

  const menu = MENUS[normalizedRole] ?? [];
  const normalizedPath = path.replace(/\/+$/, "") || "/";
  const activeItem = menu
    .flatMap((section) => section.items)
    .find((item) => {
      const [itemPath, itemHash] = item.href.split("#");
      if (itemPath !== normalizedPath) return false;
      return itemHash ? currentHash === `#${itemHash}` : currentHash === "";
    });

  /* =======================================================
     USER INITIAL
     ======================================================= */

  const initial =
    name?.charAt(0).toUpperCase() ||
    email?.charAt(0).toUpperCase() ||
    "S";

  const displayInSidebar = name || email || "Member";
  /* =======================================================
     DISPLAY ROLE
     ======================================================= */

  const displayRole =
    normalizedRole === "superadmin"
      ? "Super Admin"
      : normalizedRole === "referee_judge"
        ? "Referee / Judge"
        : normalizedRole.charAt(0).toUpperCase() +
          normalizedRole.slice(1);

  /* =======================================================
     BRAND LINK
     ======================================================= */

  const brandHref =
    normalizedRole === "boxer"
      ? "/dashboard/boxer"
      : normalizedRole === "superadmin"
        ? "/dashboard/superadmin"
        : normalizedRole === "referee_judge"
          ? "/dashboard/referee-judge"
          : normalizedRole === "association"
            ? "/dashboard/association"
          : "/dashboard";

  /* =======================================================
     RENDER
     ======================================================= */

  return (
    <aside
      className="
        hidden
        lg:flex
        fixed
        left-0
        top-0
        z-40
        h-screen
        w-[270px]
        bg-[#071426]
        text-white
        flex-col
        shrink-0
        overflow-hidden
      "
    >
      {/* ===================================================
          BRAND
          =================================================== */}

      <div className="shrink-0 px-6 pt-6 pb-5">
        <Link
          href={brandHref}
          className="block"
        >
          <div className="text-white">
            <h1 className="text-[25px] font-extrabold leading-[1.08] tracking-tight">
              NBDABA
            </h1>
            <p className="mt-2 max-w-[220px] text-[10px] font-semibold uppercase leading-relaxed tracking-[0.08em] text-slate-400">
              North Bombay District Amateur Boxing Association
            </p>
          </div>
        </Link>

        <div className="mt-7 h-px bg-white/10" />
      </div>

      {/* ===================================================
          NAVIGATION
          =================================================== */}

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 pb-3 scrollbar-none">
        {menu.map((section) => (
          <div
            key={section.group}
            className="mb-5"
          >
            {/* Section title */}

            <p
              className="
                px-3
                mb-1.5
                text-[11px]
                font-semibold
                uppercase
                tracking-[0.08em]
                text-slate-400
              "
            >
              {section.group}
            </p>

            {/* Menu items */}

            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = item === activeItem;

                const Icon = item.icon;

                return (
                  <Link
                    key={`${item.href}-${item.name}`}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={[
                      "group",
                      "flex",
                      "items-center",
                      "gap-3",
                      "rounded-xl",
                      "px-3",
                      "py-2",
                      "text-[14px]",
                      "font-medium",
                      "transition-all",
                      "duration-200",

                      isActive
                        ? [
                            "bg-[#ed1c24]",
                            "text-white",
                            "shadow-lg",
                            "shadow-red-900/20",
                          ].join(" ")
                        : [
                            "text-slate-200",
                            "hover:bg-white/5",
                            "hover:text-white",
                          ].join(" "),
                    ].join(" ")}
                  >
                    {/* Icon */}

                    <span
                      className={[
                        "w-5",
                        "h-5",
                        "shrink-0",
                        "flex",
                        "items-center",
                        "justify-center",
                        "transition-colors",

                        isActive
                          ? "text-white"
                          : "text-slate-300 group-hover:text-white",
                      ].join(" ")}
                    >
                      <Icon
                        size={18}
                        strokeWidth={1.9}
                      />
                    </span>

                    {/* Text */}

                    <span className="truncate">
                      {item.name}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* ===================================================
          USER AREA
          =================================================== */}

      <div className="mt-auto shrink-0 px-3 pb-4">
        <div
          className="
            rounded-2xl
            border
            border-white/10
            bg-white/[0.03]
            p-3
          "
        >
          <div className="flex items-center gap-3">
            {/* Avatar */}

            <div
              className="
                w-11
                h-11
                rounded-full
                bg-[#ed1c24]
                flex
                items-center
                justify-center
                text-white
                font-bold
                text-base
                shrink-0
              "
            >
              {initial}
            </div>

            {/* User details */}

            <div className="min-w-0 flex-1">
              <p
                className="
                  text-sm
                  font-semibold
                  text-white
                  truncate
                "
              >
              {displayInSidebar}
              </p>

              <p
                className="
                  text-xs
                  text-slate-400
                  mt-0.5
                  capitalize
                "
              >
                {displayRole}
              </p>
            </div>

            {/* Chevron */}

            <ChevronDown
              size={18}
              strokeWidth={1.8}
              className="text-slate-400 shrink-0"
            />
          </div>
        </div>

        {/* =================================================
            SIGN OUT
            ================================================= */}

        <button
          type="button"
          onClick={handleLogout}
          className="
            mt-2
            w-full
            rounded-xl
            border
            border-white/10
            px-4
            py-3
            text-left
            text-sm
            font-medium
            text-red-400
            hover:bg-red-500/10
            hover:text-red-300
            transition-colors
            flex
            items-center
          "
        >
          <LogOut
            size={17}
            strokeWidth={1.9}
            className="mr-3 shrink-0"
          />

          Sign out
        </button>
      </div>
    </aside>
  );
}