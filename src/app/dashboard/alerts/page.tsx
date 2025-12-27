"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Check,
  CheckCheck,
  Filter,
  AlertTriangle,
  TrendingDown,
  FileX,
  Award,
  Clock,
  User,
  ChevronRight,
  BellOff,
  Sparkles,
  XCircle,
  Info,
} from "lucide-react";
import { Header } from "@/components/dashboard/Header";

interface Alert {
  id: string;
  type:
    | "LOW_ATTENDANCE"
    | "POOR_PERFORMANCE"
    | "MISSING_ASSIGNMENT"
    | "IMPROVEMENT"
    | "GENERAL";
  title: string;
  message: string;
  studentName: string;
  isRead: boolean;
  createdAt: string;
}

// Stat Card
function StatCard({
  title,
  value,
  icon: Icon,
  color,
  delay = 0,
}: {
  title: string;
  value: number;
  icon: React.ComponentType<{ style?: React.CSSProperties }>;
  color: "amber" | "red" | "purple" | "green";
  delay?: number;
}) {
  const colorMap = {
    amber: {
      bg: "#fffbeb",
      icon: "#d97706",
      accent: "#d97706",
      lightBg: "#fef3c7",
    },
    red: {
      bg: "#fef2f2",
      icon: "#dc2626",
      accent: "#dc2626",
      lightBg: "#fee2e2",
    },
    purple: {
      bg: "#faf5ff",
      icon: "#9333ea",
      accent: "#9333ea",
      lightBg: "#f3e8ff",
    },
    green: {
      bg: "#ecfdf5",
      icon: "#059669",
      accent: "#059669",
      lightBg: "#d1fae5",
    },
  };

  const colors = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        border: "1px solid #f3f4f6",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: "4px",
          backgroundColor: colors.accent,
        }}
      />
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div>
          <p
            style={{
              fontSize: "13px",
              fontWeight: 500,
              color: "#6b7280",
              marginBottom: "8px",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            {title}
          </p>
          <p
            style={{
              fontSize: "36px",
              fontWeight: 700,
              color: "#111827",
              lineHeight: 1,
            }}
          >
            {value}
          </p>
        </div>
        <div
          style={{
            width: "52px",
            height: "52px",
            borderRadius: "14px",
            backgroundColor: colors.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon style={{ width: "26px", height: "26px", color: colors.icon }} />
        </div>
      </div>
    </motion.div>
  );
}

// Alert Card Component
function AlertCard({
  alert,
  onMarkRead,
  index,
}: {
  alert: Alert;
  onMarkRead: (id: string) => void;
  index: number;
}) {
  const getAlertConfig = () => {
    switch (alert.type) {
      case "LOW_ATTENDANCE":
        return {
          icon: AlertTriangle,
          color: "#d97706",
          bg: "#fffbeb",
          border: "#fef3c7",
          label: "Attendance",
        };
      case "POOR_PERFORMANCE":
        return {
          icon: TrendingDown,
          color: "#dc2626",
          bg: "#fef2f2",
          border: "#fee2e2",
          label: "Performance",
        };
      case "MISSING_ASSIGNMENT":
        return {
          icon: FileX,
          color: "#9333ea",
          bg: "#faf5ff",
          border: "#f3e8ff",
          label: "Assignment",
        };
      case "IMPROVEMENT":
        return {
          icon: Award,
          color: "#059669",
          bg: "#ecfdf5",
          border: "#d1fae5",
          label: "Improvement",
        };
      default:
        return {
          icon: Info,
          color: "#6b7280",
          bg: "#f9fafb",
          border: "#e5e7eb",
          label: "General",
        };
    }
  };

  const config = getAlertConfig();
  const Icon = config.icon;
  const timeAgo = getTimeAgo(alert.createdAt);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      style={{
        backgroundColor: alert.isRead ? "#ffffff" : "#fefefe",
        borderRadius: "14px",
        padding: "20px",
        boxShadow: alert.isRead
          ? "0 1px 2px rgba(0,0,0,0.05)"
          : "0 4px 12px rgba(128,0,32,0.1)",
        border: `1px solid ${alert.isRead ? "#f3f4f6" : "rgba(128,0,32,0.15)"}`,
        position: "relative",
        transition: "all 0.2s",
        cursor: "pointer",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateX(4px)";
        e.currentTarget.style.boxShadow = "0 6px 16px rgba(128,0,32,0.12)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateX(0)";
        e.currentTarget.style.boxShadow = alert.isRead
          ? "0 1px 2px rgba(0,0,0,0.05)"
          : "0 4px 12px rgba(128,0,32,0.1)";
      }}
    >
      {/* Unread indicator */}
      {!alert.isRead && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: "4px",
            backgroundColor: "#800020",
            borderRadius: "14px 0 0 14px",
          }}
        />
      )}

      <div style={{ display: "flex", gap: "16px" }}>
        {/* Icon */}
        <div
          style={{
            width: "48px",
            height: "48px",
            borderRadius: "12px",
            backgroundColor: config.bg,
            border: `1px solid ${config.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icon
            style={{ width: "24px", height: "24px", color: config.color }}
          />
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              marginBottom: "6px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <h4
                style={{ fontSize: "15px", fontWeight: 600, color: "#111827" }}
              >
                {alert.title}
              </h4>
              <span
                style={{
                  padding: "3px 10px",
                  borderRadius: "12px",
                  fontSize: "11px",
                  fontWeight: 600,
                  backgroundColor: config.bg,
                  color: config.color,
                  textTransform: "uppercase",
                  letterSpacing: "0.3px",
                }}
              >
                {config.label}
              </span>
            </div>
            {!alert.isRead && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkRead(alert.id);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "6px 12px",
                  fontSize: "12px",
                  fontWeight: 500,
                  color: "#800020",
                  backgroundColor: "#fdf2f4",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#800020";
                  e.currentTarget.style.color = "#ffffff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#fdf2f4";
                  e.currentTarget.style.color = "#800020";
                }}
              >
                <Check style={{ width: "14px", height: "14px" }} />
                Mark Read
              </button>
            )}
          </div>

          <p
            style={{
              fontSize: "14px",
              color: "#4b5563",
              marginBottom: "10px",
              lineHeight: 1.5,
            }}
          >
            {alert.message}
          </p>

          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <User
                style={{ width: "14px", height: "14px", color: "#9ca3af" }}
              />
              <span style={{ fontSize: "13px", color: "#6b7280" }}>
                {alert.studentName}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Clock
                style={{ width: "14px", height: "14px", color: "#9ca3af" }}
              />
              <span style={{ fontSize: "13px", color: "#9ca3af" }}>
                {timeAgo}
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Time ago helper
function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  useEffect(() => {
    async function fetchAlerts() {
      setLoading(true);
      try {
        const params = new URLSearchParams({ limit: "100" });
        if (filter === "unread") params.append("unreadOnly", "true");

        const res = await fetch(`/api/alerts?${params}`);
        if (res.ok) {
          const data = await res.json();
          setAlerts(data.alerts || []);
        }
      } catch (error) {
        console.error("Error fetching alerts:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchAlerts();
  }, [filter]);

  const handleMarkRead = async (id: string) => {
    try {
      const res = await fetch("/api/alerts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId: id, isRead: true }),
      });
      if (res.ok) {
        setAlerts((prev) =>
          prev.map((a) => (a.id === id ? { ...a, isRead: true } : a)),
        );
      }
    } catch (error) {
      console.error("Error marking alert as read:", error);
    }
  };

  const handleMarkAllRead = async () => {
    const unreadAlerts = alerts.filter((a) => !a.isRead);
    for (const alert of unreadAlerts) {
      await handleMarkRead(alert.id);
    }
  };

  const alertsByType = {
    LOW_ATTENDANCE: alerts.filter((a) => a.type === "LOW_ATTENDANCE").length,
    POOR_PERFORMANCE: alerts.filter((a) => a.type === "POOR_PERFORMANCE")
      .length,
    MISSING_ASSIGNMENT: alerts.filter((a) => a.type === "MISSING_ASSIGNMENT")
      .length,
    IMPROVEMENT: alerts.filter((a) => a.type === "IMPROVEMENT").length,
  };

  const unreadCount = alerts.filter((a) => !a.isRead).length;

  let filteredAlerts =
    filter === "unread" ? alerts.filter((a) => !a.isRead) : alerts;
  if (typeFilter !== "all") {
    filteredAlerts = filteredAlerts.filter((a) => a.type === typeFilter);
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f9fafb",
        }}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          style={{
            width: "48px",
            height: "48px",
            border: "4px solid #f3f4f6",
            borderTopColor: "#800020",
            borderRadius: "50%",
          }}
        />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <Header
        title="Alerts & Notifications"
        subtitle={`${unreadCount} unread alerts requiring attention`}
      />

      <div
        style={{ padding: "24px 32px", maxWidth: "1600px", margin: "0 auto" }}
      >
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            borderRadius: "20px",
            background:
              "linear-gradient(135deg, #800020 0%, #a91d4a 50%, #c73e67 100%)",
            padding: "32px",
            marginBottom: "24px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              right: "-30px",
              top: "-30px",
              width: "150px",
              height: "150px",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.1)",
            }}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  marginBottom: "8px",
                }}
              >
                <Bell
                  style={{ width: "28px", height: "28px", color: "#ffffff" }}
                />
                <h2
                  style={{
                    fontSize: "28px",
                    fontWeight: 700,
                    color: "#ffffff",
                  }}
                >
                  Alert Center
                </h2>
              </div>
              <p
                style={{
                  fontSize: "16px",
                  color: "rgba(255,255,255,0.8)",
                  maxWidth: "500px",
                }}
              >
                Stay informed about student performance, attendance, and
                important updates
              </p>
            </div>

            <div style={{ display: "flex", gap: "24px" }}>
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontSize: "42px",
                    fontWeight: 700,
                    color: "#ffffff",
                  }}
                >
                  {unreadCount}
                </p>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
                  Unread
                </p>
              </div>
              <div
                style={{
                  width: "1px",
                  backgroundColor: "rgba(255,255,255,0.2)",
                }}
              />
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontSize: "42px",
                    fontWeight: 700,
                    color: "#ffffff",
                  }}
                >
                  {alerts.length}
                </p>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
                  Total
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "20px",
            marginBottom: "24px",
          }}
        >
          <StatCard
            title="Low Attendance"
            value={alertsByType.LOW_ATTENDANCE}
            icon={AlertTriangle}
            color="amber"
            delay={0}
          />
          <StatCard
            title="Poor Performance"
            value={alertsByType.POOR_PERFORMANCE}
            icon={TrendingDown}
            color="red"
            delay={0.1}
          />
          <StatCard
            title="Missing Assignments"
            value={alertsByType.MISSING_ASSIGNMENT}
            icon={FileX}
            color="purple"
            delay={0.2}
          />
          <StatCard
            title="Improvements"
            value={alertsByType.IMPROVEMENT}
            icon={Award}
            color="green"
            delay={0.3}
          />
        </div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            padding: "20px 24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            border: "1px solid #f3f4f6",
            marginBottom: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Filter
                style={{ width: "18px", height: "18px", color: "#6b7280" }}
              />
              <span
                style={{ fontSize: "14px", fontWeight: 500, color: "#374151" }}
              >
                Filter:
              </span>
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={{
                padding: "10px 16px",
                fontSize: "14px",
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
                outline: "none",
                backgroundColor: "#f9fafb",
                cursor: "pointer",
                minWidth: "140px",
              }}
            >
              <option value="all">All Alerts</option>
              <option value="unread">Unread Only</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              style={{
                padding: "10px 16px",
                fontSize: "14px",
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
                outline: "none",
                backgroundColor: "#f9fafb",
                cursor: "pointer",
                minWidth: "180px",
              }}
            >
              <option value="all">All Types</option>
              <option value="LOW_ATTENDANCE">Low Attendance</option>
              <option value="POOR_PERFORMANCE">Poor Performance</option>
              <option value="MISSING_ASSIGNMENT">Missing Assignment</option>
              <option value="IMPROVEMENT">Improvement</option>
            </select>
          </div>

          <button
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 20px",
              fontSize: "14px",
              fontWeight: 600,
              color: unreadCount === 0 ? "#9ca3af" : "#ffffff",
              backgroundColor: unreadCount === 0 ? "#f3f4f6" : "#800020",
              border: "none",
              borderRadius: "10px",
              cursor: unreadCount === 0 ? "not-allowed" : "pointer",
              transition: "all 0.2s",
              opacity: unreadCount === 0 ? 0.6 : 1,
            }}
            onMouseEnter={(e) => {
              if (unreadCount > 0) {
                e.currentTarget.style.backgroundColor = "#a91d4a";
              }
            }}
            onMouseLeave={(e) => {
              if (unreadCount > 0) {
                e.currentTarget.style.backgroundColor = "#800020";
              }
            }}
          >
            <CheckCheck style={{ width: "18px", height: "18px" }} />
            Mark All Read
          </button>
        </motion.div>

        {/* Alerts List */}
        {filteredAlerts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "60px 40px",
              textAlign: "center",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #f3f4f6",
            }}
          >
            <div
              style={{
                width: "80px",
                height: "80px",
                borderRadius: "50%",
                backgroundColor: "#ecfdf5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 20px",
              }}
            >
              <BellOff
                style={{ width: "40px", height: "40px", color: "#059669" }}
              />
            </div>
            <h3
              style={{
                fontSize: "20px",
                fontWeight: 600,
                color: "#111827",
                marginBottom: "8px",
              }}
            >
              {filter === "unread" ? "All caught up!" : "No alerts found"}
            </h3>
            <p style={{ fontSize: "15px", color: "#6b7280" }}>
              {filter === "unread"
                ? "You have no unread alerts. Great job staying on top of things!"
                : "No alerts match your current filter criteria."}
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            <AnimatePresence>
              {filteredAlerts.map((alert, index) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onMarkRead={handleMarkRead}
                  index={index}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Summary Section */}
        {alerts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{
              marginTop: "24px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "24px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #f3f4f6",
            }}
          >
            <h3
              style={{
                fontSize: "18px",
                fontWeight: 600,
                color: "#111827",
                marginBottom: "20px",
              }}
            >
              Alert Summary & Actions
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "20px",
              }}
            >
              <div
                style={{
                  padding: "20px",
                  borderRadius: "12px",
                  backgroundColor: "#fef2f2",
                  border: "1px solid #fee2e2",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginBottom: "12px",
                  }}
                >
                  <XCircle
                    style={{ width: "20px", height: "20px", color: "#dc2626" }}
                  />
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "#dc2626",
                    }}
                  >
                    Critical
                  </span>
                </div>
                <p style={{ fontSize: "15px", color: "#374151" }}>
                  {alertsByType.POOR_PERFORMANCE + alertsByType.LOW_ATTENDANCE}{" "}
                  students need immediate attention for academic or attendance
                  issues.
                </p>
              </div>
              <div
                style={{
                  padding: "20px",
                  borderRadius: "12px",
                  backgroundColor: "#faf5ff",
                  border: "1px solid #f3e8ff",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginBottom: "12px",
                  }}
                >
                  <FileX
                    style={{ width: "20px", height: "20px", color: "#9333ea" }}
                  />
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "#9333ea",
                    }}
                  >
                    Pending Work
                  </span>
                </div>
                <p style={{ fontSize: "15px", color: "#374151" }}>
                  {alertsByType.MISSING_ASSIGNMENT} students have missing
                  assignments that need follow-up.
                </p>
              </div>
              <div
                style={{
                  padding: "20px",
                  borderRadius: "12px",
                  backgroundColor: "#ecfdf5",
                  border: "1px solid #d1fae5",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginBottom: "12px",
                  }}
                >
                  <Sparkles
                    style={{ width: "20px", height: "20px", color: "#059669" }}
                  />
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "#059669",
                    }}
                  >
                    Positive News
                  </span>
                </div>
                <p style={{ fontSize: "15px", color: "#374151" }}>
                  {alertsByType.IMPROVEMENT} students have shown notable
                  improvement. Consider recognition!
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
