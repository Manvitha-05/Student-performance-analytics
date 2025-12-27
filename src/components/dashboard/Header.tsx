"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Bell, User, LogOut, Settings } from "lucide-react";
import { useSession, signOut } from "next-auth/react";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const { data: session } = useSession();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifications = [
    {
      id: 1,
      title: "Low Attendance Alert",
      message: "5 students have attendance below 75%",
      time: "2m ago",
      type: "warning",
      unread: true,
    },
    {
      id: 2,
      title: "Performance Update",
      message: "CSE 3rd Year average improved by 5%",
      time: "1h ago",
      type: "success",
      unread: true,
    },
    {
      id: 3,
      title: "New Exam Results",
      message: "Mid Semester results are available",
      time: "3h ago",
      type: "info",
      unread: false,
    },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

  const headerStyle: React.CSSProperties = {
    position: "sticky",
    top: 0,
    zIndex: 30,
    backgroundColor: "rgba(255, 255, 255, 0.98)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid #f3f4f6",
    boxShadow: "0 1px 3px rgba(128, 0, 32, 0.04)",
  };

  const containerStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    height: "72px",
    padding: "0 28px",
  };

  const searchContainerStyle: React.CSSProperties = {
    position: "relative",
    width: "280px",
  };

  const searchInputStyle: React.CSSProperties = {
    width: "100%",
    height: "44px",
    padding: "0 16px 0 44px",
    backgroundColor: searchFocused ? "#fff" : "#fdf2f4",
    border: searchFocused
      ? "2px solid #800020"
      : "1px solid rgba(128, 0, 32, 0.1)",
    borderRadius: "12px",
    fontSize: "14px",
    color: "#1f2937",
    outline: "none",
    transition: "all 0.2s ease",
    boxShadow: searchFocused ? "0 0 0 4px rgba(128, 0, 32, 0.1)" : "none",
  };

  const iconButtonStyle: React.CSSProperties = {
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "44px",
    height: "44px",
    backgroundColor: "#fdf2f4",
    border: "1px solid rgba(128, 0, 32, 0.1)",
    borderRadius: "12px",
    color: "#800020",
    cursor: "pointer",
    transition: "all 0.2s ease",
  };

  const dropdownStyle: React.CSSProperties = {
    position: "absolute",
    right: 0,
    marginTop: "8px",
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    boxShadow:
      "0 20px 40px rgba(128, 0, 32, 0.15), 0 8px 16px rgba(0, 0, 0, 0.08)",
    border: "1px solid #f3f4f6",
    overflow: "hidden",
    minWidth: "320px",
  };

  const notificationItemStyle: React.CSSProperties = {
    padding: "16px",
    borderBottom: "1px solid #f9fafb",
    cursor: "pointer",
    transition: "background-color 0.15s ease",
  };

  return (
    <header style={headerStyle}>
      <div style={containerStyle}>
        {/* Title Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h1
            style={{
              fontSize: "26px",
              fontWeight: 700,
              color: "#111827",
              letterSpacing: "-0.02em",
              margin: 0,
            }}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              style={{
                fontSize: "14px",
                color: "#6b7280",
                marginTop: "2px",
              }}
            >
              {subtitle}
            </p>
          )}
        </motion.div>

        {/* Right Section */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {/* Search */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            style={searchContainerStyle}
          >
            <Search
              style={{
                position: "absolute",
                left: "14px",
                top: "50%",
                transform: "translateY(-50%)",
                width: "18px",
                height: "18px",
                color: searchFocused ? "#800020" : "#9ca3af",
                transition: "color 0.2s ease",
              }}
            />
            <input
              type="text"
              placeholder="Search students, subjects..."
              style={searchInputStyle}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
          </motion.div>

          {/* Notifications */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            style={{ position: "relative" }}
          >
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfile(false);
              }}
              style={iconButtonStyle}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#fce7eb";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#fdf2f4";
              }}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "6px",
                    right: "6px",
                    width: "18px",
                    height: "18px",
                    backgroundColor: "#800020",
                    borderRadius: "50%",
                    fontSize: "11px",
                    fontWeight: 600,
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "2px solid #fff",
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  style={dropdownStyle}
                >
                  <div
                    style={{
                      padding: "16px 20px",
                      borderBottom: "1px solid #f3f4f6",
                      background:
                        "linear-gradient(135deg, #fdf2f4 0%, #fff 100%)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <h3
                        style={{
                          fontSize: "16px",
                          fontWeight: 600,
                          color: "#111827",
                          margin: 0,
                        }}
                      >
                        Notifications
                      </h3>
                      {unreadCount > 0 && (
                        <span
                          style={{
                            padding: "4px 10px",
                            backgroundColor: "#800020",
                            color: "#fff",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: 500,
                          }}
                        >
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ maxHeight: "320px", overflowY: "auto" }}>
                    {notifications.map((notification, index) => (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        style={{
                          ...notificationItemStyle,
                          backgroundColor: notification.unread
                            ? "#fefbfc"
                            : "#fff",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#fdf2f4";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor =
                            notification.unread ? "#fefbfc" : "#fff";
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "start",
                            gap: "12px",
                          }}
                        >
                          <div
                            style={{
                              width: "10px",
                              height: "10px",
                              marginTop: "5px",
                              borderRadius: "50%",
                              backgroundColor:
                                notification.type === "warning"
                                  ? "#f59e0b"
                                  : notification.type === "success"
                                    ? "#10b981"
                                    : "#800020",
                              flexShrink: 0,
                            }}
                          />
                          <div style={{ flex: 1 }}>
                            <p
                              style={{
                                fontSize: "14px",
                                fontWeight: notification.unread ? 600 : 500,
                                color: "#111827",
                                margin: 0,
                              }}
                            >
                              {notification.title}
                            </p>
                            <p
                              style={{
                                fontSize: "13px",
                                color: "#6b7280",
                                marginTop: "4px",
                              }}
                            >
                              {notification.message}
                            </p>
                            <p
                              style={{
                                fontSize: "12px",
                                color: "#9ca3af",
                                marginTop: "6px",
                              }}
                            >
                              {notification.time}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <div
                    style={{
                      padding: "12px 16px",
                      borderTop: "1px solid #f3f4f6",
                      background:
                        "linear-gradient(135deg, #fdf2f4 0%, #fff 100%)",
                      textAlign: "center",
                    }}
                  >
                    <button
                      style={{
                        background: "none",
                        border: "none",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#800020",
                        cursor: "pointer",
                        padding: "8px 16px",
                        borderRadius: "8px",
                        transition: "background-color 0.15s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor =
                          "rgba(128, 0, 32, 0.1)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      View all notifications
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Profile */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.4 }}
            style={{ position: "relative" }}
          >
            <button
              onClick={() => {
                setShowProfile(!showProfile);
                setShowNotifications(false);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "6px 12px 6px 6px",
                backgroundColor: "#fdf2f4",
                border: "1px solid rgba(128, 0, 32, 0.1)",
                borderRadius: "12px",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#fce7eb";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#fdf2f4";
              }}
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "10px",
                  background:
                    "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: "14px",
                }}
              >
                {session?.user?.name?.charAt(0) || "A"}
              </div>
              <div style={{ textAlign: "left" }}>
                <p
                  style={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "#111827",
                    margin: 0,
                  }}
                >
                  {session?.user?.name || "Admin"}
                </p>
                <p
                  style={{
                    fontSize: "12px",
                    color: "#6b7280",
                    margin: 0,
                  }}
                >
                  {session?.user?.role === "ADMIN"
                    ? "Administrator"
                    : "Faculty"}
                </p>
              </div>
            </button>

            <AnimatePresence>
              {showProfile && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  style={{
                    ...dropdownStyle,
                    minWidth: "220px",
                  }}
                >
                  <div style={{ padding: "8px" }}>
                    <button
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        width: "100%",
                        padding: "12px 16px",
                        backgroundColor: "transparent",
                        border: "none",
                        borderRadius: "10px",
                        cursor: "pointer",
                        fontSize: "14px",
                        color: "#374151",
                        transition: "background-color 0.15s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#fdf2f4";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      <User size={18} style={{ color: "#800020" }} />
                      View Profile
                    </button>
                    <button
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        width: "100%",
                        padding: "12px 16px",
                        backgroundColor: "transparent",
                        border: "none",
                        borderRadius: "10px",
                        cursor: "pointer",
                        fontSize: "14px",
                        color: "#374151",
                        transition: "background-color 0.15s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#fdf2f4";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      <Settings size={18} style={{ color: "#800020" }} />
                      Settings
                    </button>
                    <div
                      style={{
                        height: "1px",
                        backgroundColor: "#f3f4f6",
                        margin: "8px 0",
                      }}
                    />
                    <button
                      onClick={() => signOut({ callbackUrl: "/login" })}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        width: "100%",
                        padding: "12px 16px",
                        backgroundColor: "transparent",
                        border: "none",
                        borderRadius: "10px",
                        cursor: "pointer",
                        fontSize: "14px",
                        color: "#dc2626",
                        transition: "background-color 0.15s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#fef2f2";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      <LogOut size={18} />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </header>
  );
}
