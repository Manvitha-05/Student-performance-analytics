"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Calendar,
  FileText,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  BarChart3,
  UserCog,
  LogOut,
  ClipboardList,
} from "lucide-react";
import { useSidebar } from "@/contexts/SidebarContext";

const adminMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Users, label: "Students", href: "/dashboard/students" },
  { icon: UserCog, label: "Staff Management", href: "/dashboard/staff" },
  { icon: BookOpen, label: "Classes", href: "/dashboard/classes" },
  { icon: GraduationCap, label: "Subjects", href: "/dashboard/subjects" },
  { icon: BarChart3, label: "Performance", href: "/dashboard/performance" },
  { icon: Calendar, label: "Attendance", href: "/dashboard/attendance" },
  { icon: FileText, label: "Reports", href: "/dashboard/reports" },
  { icon: Bell, label: "Alerts", href: "/dashboard/alerts" },
  { icon: Settings, label: "Settings", href: "/dashboard/settings" },
];

const staffMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Users, label: "My Students", href: "/dashboard/students" },
  { icon: GraduationCap, label: "My Subjects", href: "/dashboard/subjects" },
  { icon: ClipboardList, label: "Manage Marks", href: "/dashboard/marks" },
  { icon: FileText, label: "Assignments", href: "/dashboard/assignments" },
  { icon: BarChart3, label: "Performance", href: "/dashboard/performance" },
  { icon: Calendar, label: "Take Attendance", href: "/dashboard/attendance/take" },
  { icon: Bell, label: "Alerts", href: "/dashboard/alerts" },
  { icon: Settings, label: "Settings", href: "/dashboard/settings" },
];

export function Sidebar() {
  const { collapsed, toggleCollapsed } = useSidebar();
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  const isAdmin = session?.user?.role === "ADMIN";
  const menuItems = isAdmin ? adminMenuItems : staffMenuItems;

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push("/login");
  };

  const sidebarWidth = collapsed ? "80px" : "256px";

  return (
    <aside
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        zIndex: 40,
        height: "100vh",
        backgroundColor: "#ffffff",
        borderRight: "1px solid #e5e7eb",
        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
        transition: "width 0.3s ease-in-out",
        width: sidebarWidth,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Logo Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          height: "64px",
          padding: collapsed ? "0" : "0 16px",
          backgroundColor: "#800020",
          flexShrink: 0,
        }}
      >
        {!collapsed && (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                backgroundColor: "rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <GraduationCap
                style={{ width: "20px", height: "20px", color: "#ffffff" }}
              />
            </div>
            <span
              style={{ fontWeight: 700, color: "#ffffff", fontSize: "16px" }}
            >
              EduAnalytics
            </span>
          </div>
        )}
        <button
          onClick={toggleCollapsed}
          style={{
            padding: "8px",
            borderRadius: "8px",
            backgroundColor: "rgba(255,255,255,0.1)",
            border: "none",
            cursor: "pointer",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {collapsed ? (
            <ChevronRight style={{ width: "20px", height: "20px" }} />
          ) : (
            <ChevronLeft style={{ width: "20px", height: "20px" }} />
          )}
        </button>
      </div>

      {/* Role Badge */}
      {!collapsed && (
        <div
          style={{
            padding: "12px 16px",
            backgroundColor: "#fdf2f4",
            flexShrink: 0,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "4px 12px",
              borderRadius: "9999px",
              fontSize: "12px",
              fontWeight: 500,
              backgroundColor: isAdmin ? "#800020" : "rgba(128,0,32,0.1)",
              color: isAdmin ? "#ffffff" : "#800020",
            }}
          >
            {isAdmin ? "Administrator" : "Staff"}
          </span>
        </div>
      )}

      {/* Navigation */}
      <nav
        style={{
          flex: 1,
          padding: "16px 12px",
          overflowY: "auto",
          overflowX: "hidden",
        }}
      >
        {menuItems.map((item) => {
          // Dashboard should only be active on exact match
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              style={{ textDecoration: "none" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: collapsed ? "12px" : "12px 12px",
                  borderRadius: "12px",
                  marginBottom: "4px",
                  backgroundColor: isActive ? "#800020" : "transparent",
                  color: isActive ? "#ffffff" : "#4b5563",
                  boxShadow: isActive
                    ? "0 4px 6px -1px rgba(128,0,32,0.25)"
                    : "none",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  justifyContent: collapsed ? "center" : "flex-start",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = "#fdf2f4";
                    e.currentTarget.style.color = "#800020";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = "transparent";
                    e.currentTarget.style.color = "#4b5563";
                  }
                }}
              >
                <Icon
                  style={{ width: "20px", height: "20px", flexShrink: 0 }}
                />
                {!collapsed && (
                  <span
                    style={{
                      fontWeight: 500,
                      whiteSpace: "nowrap",
                      fontSize: "14px",
                    }}
                  >
                    {item.label}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User Section */}
      <div
        style={{
          padding: "16px",
          borderTop: "1px solid #e5e7eb",
          backgroundColor: "#fdf2f4",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            justifyContent: collapsed ? "center" : "flex-start",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              backgroundColor: "#800020",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "16px",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              flexShrink: 0,
            }}
          >
            {session?.user?.name?.charAt(0) || "U"}
          </div>
          {!collapsed && (
            <>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p
                  style={{
                    fontSize: "14px",
                    fontWeight: 500,
                    color: "#1f2937",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    margin: 0,
                  }}
                >
                  {session?.user?.name || "User"}
                </p>
                <p
                  style={{
                    fontSize: "12px",
                    color: "#6b7280",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    margin: 0,
                  }}
                >
                  {session?.user?.email || ""}
                </p>
              </div>
              <button
                onClick={handleLogout}
                style={{
                  padding: "8px",
                  borderRadius: "8px",
                  backgroundColor: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "#6b7280",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = "#800020";
                  e.currentTarget.style.backgroundColor = "rgba(128,0,32,0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = "#6b7280";
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
                title="Logout"
              >
                <LogOut style={{ width: "18px", height: "18px" }} />
              </button>
            </>
          )}
        </div>
        {collapsed && (
          <button
            onClick={handleLogout}
            style={{
              marginTop: "8px",
              width: "100%",
              padding: "8px",
              borderRadius: "8px",
              backgroundColor: "transparent",
              border: "none",
              cursor: "pointer",
              color: "#6b7280",
              display: "flex",
              justifyContent: "center",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#800020";
              e.currentTarget.style.backgroundColor = "rgba(128,0,32,0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "#6b7280";
              e.currentTarget.style.backgroundColor = "transparent";
            }}
            title="Logout"
          >
            <LogOut style={{ width: "18px", height: "18px" }} />
          </button>
        )}
      </div>
    </aside>
  );
}
