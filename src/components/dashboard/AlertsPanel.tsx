"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  TrendingDown,
  UserX,
  Clock,
  CheckCircle,
  X,
} from "lucide-react";

interface Alert {
  id: string;
  type: "attendance" | "performance" | "warning" | "info" | "LOW_ATTENDANCE" | "POOR_PERFORMANCE" | "MISSING_ASSIGNMENT" | "IMPROVEMENT" | "GENERAL";
  title: string;
  message: string;
  time?: string;
  createdAt?: string;
  studentName?: string;
  isRead?: boolean;
}

interface AlertsPanelProps {
  alerts: Alert[];
  onDismiss?: (id: string) => void;
  onMarkRead?: (id: string) => void;
  maxItems?: number;
}

const alertConfig: Record<
  string,
  {
    icon: typeof AlertTriangle;
    color: string;
    bgColor: string;
    borderColor: string;
  }
> = {
  attendance: {
    icon: UserX,
    color: "#f59e0b",
    bgColor: "#fffbeb",
    borderColor: "rgba(245, 158, 11, 0.2)",
  },
  LOW_ATTENDANCE: {
    icon: UserX,
    color: "#f59e0b",
    bgColor: "#fffbeb",
    borderColor: "rgba(245, 158, 11, 0.2)",
  },
  performance: {
    icon: TrendingDown,
    color: "#ef4444",
    bgColor: "#fef2f2",
    borderColor: "rgba(239, 68, 68, 0.2)",
  },
  POOR_PERFORMANCE: {
    icon: TrendingDown,
    color: "#ef4444",
    bgColor: "#fef2f2",
    borderColor: "rgba(239, 68, 68, 0.2)",
  },
  warning: {
    icon: AlertTriangle,
    color: "#800020",
    bgColor: "#fdf2f4",
    borderColor: "rgba(128, 0, 32, 0.2)",
  },
  MISSING_ASSIGNMENT: {
    icon: AlertTriangle,
    color: "#800020",
    bgColor: "#fdf2f4",
    borderColor: "rgba(128, 0, 32, 0.2)",
  },
  info: {
    icon: Clock,
    color: "#3b82f6",
    bgColor: "#eff6ff",
    borderColor: "rgba(59, 130, 246, 0.2)",
  },
  IMPROVEMENT: {
    icon: CheckCircle,
    color: "#10b981",
    bgColor: "#ecfdf5",
    borderColor: "rgba(16, 185, 129, 0.2)",
  },
  GENERAL: {
    icon: Clock,
    color: "#3b82f6",
    bgColor: "#eff6ff",
    borderColor: "rgba(59, 130, 246, 0.2)",
  },
};

// Default config for unknown alert types
const defaultAlertConfig = {
  icon: AlertTriangle,
  color: "#6b7280",
  bgColor: "#f9fafb",
  borderColor: "rgba(107, 114, 128, 0.2)",
};

export function AlertsPanel({
  alerts,
  onDismiss,
  onMarkRead,
  maxItems = 5,
}: AlertsPanelProps) {
  const displayedAlerts = alerts.slice(0, maxItems);

  const containerStyle: React.CSSProperties = {
    backgroundColor: "#ffffff",
    borderRadius: "20px",
    border: "1px solid #f3f4f6",
    boxShadow: "0 4px 12px rgba(128, 0, 32, 0.04)",
    overflow: "hidden",
  };

  const headerStyle: React.CSSProperties = {
    padding: "20px 24px",
    borderBottom: "1px solid #f3f4f6",
    background: "linear-gradient(135deg, #fdf2f4 0%, #fff 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  };

  const alertItemStyle: React.CSSProperties = {
    padding: "16px 24px",
    borderBottom: "1px solid #f9fafb",
    transition: "background-color 0.15s ease",
  };

  if (alerts.length === 0) {
    return (
      <div style={containerStyle}>
        <div style={headerStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "12px",
                backgroundColor: "#fdf2f4",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <AlertTriangle size={20} style={{ color: "#800020" }} />
            </div>
            <div>
              <h3
                style={{
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#111827",
                  margin: 0,
                }}
              >
                Alerts & Notifications
              </h3>
              <p
                style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px" }}
              >
                Stay updated with important events
              </p>
            </div>
          </div>
        </div>
        <div
          style={{
            padding: "48px 24px",
            textAlign: "center",
          }}
        >
          <CheckCircle
            size={48}
            style={{ color: "#10b981", margin: "0 auto 16px" }}
          />
          <p style={{ fontSize: "15px", color: "#6b7280" }}>
            All caught up! No new alerts.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "12px",
              backgroundColor: "#fdf2f4",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AlertTriangle size={20} style={{ color: "#800020" }} />
          </div>
          <div>
            <h3
              style={{
                fontSize: "16px",
                fontWeight: 600,
                color: "#111827",
                margin: 0,
              }}
            >
              Alerts & Notifications
            </h3>
            <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px" }}>
              {alerts.length} active alert{alerts.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <span
          style={{
            padding: "6px 14px",
            backgroundColor: "#800020",
            color: "#fff",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: 600,
          }}
        >
          {alerts.filter((a) => !a.isRead).length} New
        </span>
      </div>

      <div style={{ maxHeight: "400px", overflowY: "auto" }}>
        {displayedAlerts.map((alert, index) => {
          const config = alertConfig[alert.type] || defaultAlertConfig;
          const Icon = config.icon;

          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              style={{
                ...alertItemStyle,
                backgroundColor: alert.isRead ? "#fff" : "#fefbfc",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#fafafa";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = alert.isRead
                  ? "#fff"
                  : "#fefbfc";
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "14px",
                }}
              >
                <div
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "12px",
                    backgroundColor: config.bgColor,
                    border: `1px solid ${config.borderColor}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={20} style={{ color: config.color }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <h4
                      style={{
                        fontSize: "14px",
                        fontWeight: alert.isRead ? 500 : 600,
                        color: "#111827",
                        margin: 0,
                      }}
                    >
                      {alert.title}
                    </h4>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      {!alert.isRead && (
                        <span
                          style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            backgroundColor: "#800020",
                          }}
                        />
                      )}
                      {onDismiss && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDismiss(alert.id);
                          }}
                          style={{
                            width: "28px",
                            height: "28px",
                            borderRadius: "8px",
                            border: "none",
                            backgroundColor: "transparent",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: "background-color 0.15s ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#fee2e2";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor =
                              "transparent";
                          }}
                        >
                          <X size={14} style={{ color: "#9ca3af" }} />
                        </button>
                      )}
                    </div>
                  </div>
                  <p
                    style={{
                      fontSize: "13px",
                      color: "#6b7280",
                      margin: "6px 0 0",
                      lineHeight: 1.5,
                    }}
                  >
                    {alert.message}
                  </p>
                  <p
                    style={{
                      fontSize: "12px",
                      color: "#9ca3af",
                      margin: "8px 0 0",
                    }}
                  >
                    {alert.time || (alert.createdAt ? new Date(alert.createdAt).toLocaleDateString() : "")}
                    {alert.studentName && ` • ${alert.studentName}`}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {alerts.length > maxItems && (
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid #f3f4f6",
            textAlign: "center",
            background: "linear-gradient(135deg, #fdf2f4 0%, #fff 100%)",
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
              padding: "8px 20px",
              borderRadius: "10px",
              transition: "background-color 0.15s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(128, 0, 32, 0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            View all {alerts.length} alerts
          </button>
        </div>
      )}
    </div>
  );
}
