"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { Header } from "@/components/dashboard/Header";
import {
  User,
  Lock,
  Bell,
  Palette,
  Shield,
  Database,
  Mail,
  Save,
  Check,
  AlertCircle,
  Eye,
  EyeOff,
  School,
  Clock,
  Globe,
} from "lucide-react";

export default function SettingsPage() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  const [activeTab, setActiveTab] = useState("profile");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Profile form state
  const [profileData, setProfileData] = useState({
    name: session?.user?.name || "",
    email: session?.user?.email || "",
    phone: "",
  });

  // Password form state
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Notification settings
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    lowAttendance: true,
    poorPerformance: true,
    missingAssignments: true,
    weeklyReports: false,
  });

  // System settings (admin only)
  const [systemSettings, setSystemSettings] = useState({
    instituteName: "EduAnalytics Institute",
    academicYear: "2024-2025",
    attendanceThreshold: 75,
    passingPercentage: 40,
    timezone: "Asia/Kolkata",
  });

  const handleSaveProfile = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSuccess("Profile updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      });

      if (res.ok) {
        setSuccess("Password changed successfully!");
        setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
        setTimeout(() => setSuccess(""), 3000);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to change password");
      }
    } catch (err) {
      setError("Failed to change password");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotifications = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSuccess("Notification settings saved!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSystemSettings = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSuccess("System settings saved!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security", icon: Lock },
    { id: "notifications", label: "Notifications", icon: Bell },
    ...(isAdmin ? [{ id: "system", label: "System", icon: Database }] : []),
  ];

  return (
    <div className="p-6">
      <Header
        title="Settings"
        subtitle="Manage your account and application preferences"
      />

      <div style={{ display: "flex", gap: "24px", marginTop: "24px" }}>
        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          style={{
            width: "240px",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "8px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #f3f4f6",
            }}
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setError("");
                    setSuccess("");
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "12px 16px",
                    backgroundColor: isActive ? "#800020" : "transparent",
                    color: isActive ? "#ffffff" : "#4b5563",
                    border: "none",
                    borderRadius: "10px",
                    fontSize: "14px",
                    fontWeight: 500,
                    cursor: "pointer",
                    transition: "all 0.2s",
                    marginBottom: "4px",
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
                  <Icon style={{ width: "18px", height: "18px" }} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ flex: 1 }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "32px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #f3f4f6",
            }}
          >
            {/* Success/Error Messages */}
            {success && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "12px 16px",
                  backgroundColor: "#dcfce7",
                  border: "1px solid #bbf7d0",
                  borderRadius: "10px",
                  marginBottom: "24px",
                }}
              >
                <Check style={{ width: "18px", height: "18px", color: "#16a34a" }} />
                <span style={{ color: "#16a34a", fontSize: "14px", fontWeight: 500 }}>{success}</span>
              </div>
            )}

            {error && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "12px 16px",
                  backgroundColor: "#fef2f2",
                  border: "1px solid #fecaca",
                  borderRadius: "10px",
                  marginBottom: "24px",
                }}
              >
                <AlertCircle style={{ width: "18px", height: "18px", color: "#dc2626" }} />
                <span style={{ color: "#dc2626", fontSize: "14px", fontWeight: 500 }}>{error}</span>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === "profile" && (
              <div>
                <div style={{ marginBottom: "24px" }}>
                  <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#111827", marginBottom: "4px" }}>
                    Profile Information
                  </h2>
                  <p style={{ fontSize: "14px", color: "#6b7280" }}>
                    Update your personal information and contact details
                  </p>
                </div>

                <div style={{ display: "grid", gap: "20px", maxWidth: "500px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "8px" }}>
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        border: "2px solid #e5e7eb",
                        borderRadius: "10px",
                        fontSize: "14px",
                        boxSizing: "border-box",
                        transition: "border-color 0.2s",
                      }}
                      onFocus={(e) => e.currentTarget.style.borderColor = "#800020"}
                      onBlur={(e) => e.currentTarget.style.borderColor = "#e5e7eb"}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "8px" }}>
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={profileData.email}
                      disabled
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        border: "2px solid #e5e7eb",
                        borderRadius: "10px",
                        fontSize: "14px",
                        boxSizing: "border-box",
                        backgroundColor: "#f9fafb",
                        color: "#6b7280",
                      }}
                    />
                    <p style={{ fontSize: "12px", color: "#9ca3af", marginTop: "4px" }}>
                      Email cannot be changed. Contact administrator for assistance.
                    </p>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "8px" }}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      placeholder="+91 9876543210"
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        border: "2px solid #e5e7eb",
                        borderRadius: "10px",
                        fontSize: "14px",
                        boxSizing: "border-box",
                        transition: "border-color 0.2s",
                      }}
                      onFocus={(e) => e.currentTarget.style.borderColor = "#800020"}
                      onBlur={(e) => e.currentTarget.style.borderColor = "#e5e7eb"}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "8px" }}>
                      Role
                    </label>
                    <div
                      style={{
                        padding: "12px 16px",
                        backgroundColor: "#fdf2f4",
                        borderRadius: "10px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <Shield style={{ width: "16px", height: "16px", color: "#800020" }} />
                      <span style={{ fontSize: "14px", fontWeight: 500, color: "#800020" }}>
                        {session?.user?.role === "ADMIN" ? "Administrator" : "Staff"}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "12px 24px",
                      backgroundColor: saving ? "#a91d4a" : "#800020",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "10px",
                      fontSize: "14px",
                      fontWeight: 600,
                      cursor: saving ? "not-allowed" : "pointer",
                      width: "fit-content",
                      marginTop: "8px",
                    }}
                  >
                    <Save style={{ width: "18px", height: "18px" }} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === "security" && (
              <div>
                <div style={{ marginBottom: "24px" }}>
                  <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#111827", marginBottom: "4px" }}>
                    Security Settings
                  </h2>
                  <p style={{ fontSize: "14px", color: "#6b7280" }}>
                    Manage your password and security preferences
                  </p>
                </div>

                <div style={{ display: "grid", gap: "20px", maxWidth: "500px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "8px" }}>
                      Current Password
                    </label>
                    <div style={{ position: "relative" }}>
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "12px 48px 12px 16px",
                          border: "2px solid #e5e7eb",
                          borderRadius: "10px",
                          fontSize: "14px",
                          boxSizing: "border-box",
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        style={{
                          position: "absolute",
                          right: "12px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "#6b7280",
                        }}
                      >
                        {showCurrentPassword ? <EyeOff style={{ width: "18px", height: "18px" }} /> : <Eye style={{ width: "18px", height: "18px" }} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "8px" }}>
                      New Password
                    </label>
                    <div style={{ position: "relative" }}>
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "12px 48px 12px 16px",
                          border: "2px solid #e5e7eb",
                          borderRadius: "10px",
                          fontSize: "14px",
                          boxSizing: "border-box",
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        style={{
                          position: "absolute",
                          right: "12px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "#6b7280",
                        }}
                      >
                        {showNewPassword ? <EyeOff style={{ width: "18px", height: "18px" }} /> : <Eye style={{ width: "18px", height: "18px" }} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "8px" }}>
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        border: "2px solid #e5e7eb",
                        borderRadius: "10px",
                        fontSize: "14px",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>

                  <button
                    onClick={handleChangePassword}
                    disabled={saving || !passwordData.currentPassword || !passwordData.newPassword}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "12px 24px",
                      backgroundColor: saving || !passwordData.currentPassword || !passwordData.newPassword ? "#d1d5db" : "#800020",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "10px",
                      fontSize: "14px",
                      fontWeight: 600,
                      cursor: saving || !passwordData.currentPassword || !passwordData.newPassword ? "not-allowed" : "pointer",
                      width: "fit-content",
                      marginTop: "8px",
                    }}
                  >
                    <Lock style={{ width: "18px", height: "18px" }} />
                    {saving ? "Changing..." : "Change Password"}
                  </button>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === "notifications" && (
              <div>
                <div style={{ marginBottom: "24px" }}>
                  <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#111827", marginBottom: "4px" }}>
                    Notification Preferences
                  </h2>
                  <p style={{ fontSize: "14px", color: "#6b7280" }}>
                    Configure how you receive alerts and notifications
                  </p>
                </div>

                <div style={{ display: "grid", gap: "16px", maxWidth: "500px" }}>
                  {[
                    { key: "emailAlerts", label: "Email Alerts", description: "Receive notifications via email" },
                    { key: "lowAttendance", label: "Low Attendance Alerts", description: "Alert when student attendance drops below threshold" },
                    { key: "poorPerformance", label: "Poor Performance Alerts", description: "Alert when student performance is concerning" },
                    { key: "missingAssignments", label: "Missing Assignment Alerts", description: "Alert for overdue assignments" },
                    { key: "weeklyReports", label: "Weekly Reports", description: "Receive weekly summary reports" },
                  ].map((item) => (
                    <div
                      key={item.key}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "16px",
                        backgroundColor: "#f9fafb",
                        borderRadius: "12px",
                      }}
                    >
                      <div>
                        <p style={{ fontSize: "14px", fontWeight: 500, color: "#111827", marginBottom: "2px" }}>
                          {item.label}
                        </p>
                        <p style={{ fontSize: "13px", color: "#6b7280" }}>{item.description}</p>
                      </div>
                      <label style={{ position: "relative", display: "inline-block", width: "48px", height: "26px" }}>
                        <input
                          type="checkbox"
                          checked={notifications[item.key as keyof typeof notifications]}
                          onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span
                          style={{
                            position: "absolute",
                            cursor: "pointer",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: notifications[item.key as keyof typeof notifications] ? "#800020" : "#d1d5db",
                            borderRadius: "26px",
                            transition: "0.3s",
                          }}
                        >
                          <span
                            style={{
                              position: "absolute",
                              content: '""',
                              height: "20px",
                              width: "20px",
                              left: notifications[item.key as keyof typeof notifications] ? "25px" : "3px",
                              bottom: "3px",
                              backgroundColor: "#ffffff",
                              borderRadius: "50%",
                              transition: "0.3s",
                            }}
                          />
                        </span>
                      </label>
                    </div>
                  ))}

                  <button
                    onClick={handleSaveNotifications}
                    disabled={saving}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "12px 24px",
                      backgroundColor: saving ? "#a91d4a" : "#800020",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "10px",
                      fontSize: "14px",
                      fontWeight: 600,
                      cursor: saving ? "not-allowed" : "pointer",
                      width: "fit-content",
                      marginTop: "8px",
                    }}
                  >
                    <Save style={{ width: "18px", height: "18px" }} />
                    {saving ? "Saving..." : "Save Preferences"}
                  </button>
                </div>
              </div>
            )}

            {/* System Tab (Admin Only) */}
            {activeTab === "system" && isAdmin && (
              <div>
                <div style={{ marginBottom: "24px" }}>
                  <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#111827", marginBottom: "4px" }}>
                    System Settings
                  </h2>
                  <p style={{ fontSize: "14px", color: "#6b7280" }}>
                    Configure system-wide settings and defaults
                  </p>
                </div>

                <div style={{ display: "grid", gap: "20px", maxWidth: "500px" }}>
                  <div>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "8px" }}>
                      <School style={{ width: "16px", height: "16px" }} />
                      Institute Name
                    </label>
                    <input
                      type="text"
                      value={systemSettings.instituteName}
                      onChange={(e) => setSystemSettings({ ...systemSettings, instituteName: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        border: "2px solid #e5e7eb",
                        borderRadius: "10px",
                        fontSize: "14px",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "8px" }}>
                      <Clock style={{ width: "16px", height: "16px" }} />
                      Academic Year
                    </label>
                    <input
                      type="text"
                      value={systemSettings.academicYear}
                      onChange={(e) => setSystemSettings({ ...systemSettings, academicYear: e.target.value })}
                      placeholder="2024-2025"
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        border: "2px solid #e5e7eb",
                        borderRadius: "10px",
                        fontSize: "14px",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "8px" }}>
                        Attendance Threshold (%)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={systemSettings.attendanceThreshold}
                        onChange={(e) => setSystemSettings({ ...systemSettings, attendanceThreshold: parseInt(e.target.value) })}
                        style={{
                          width: "100%",
                          padding: "12px 16px",
                          border: "2px solid #e5e7eb",
                          borderRadius: "10px",
                          fontSize: "14px",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "8px" }}>
                        Passing Percentage (%)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={systemSettings.passingPercentage}
                        onChange={(e) => setSystemSettings({ ...systemSettings, passingPercentage: parseInt(e.target.value) })}
                        style={{
                          width: "100%",
                          padding: "12px 16px",
                          border: "2px solid #e5e7eb",
                          borderRadius: "10px",
                          fontSize: "14px",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "8px" }}>
                      <Globe style={{ width: "16px", height: "16px" }} />
                      Timezone
                    </label>
                    <select
                      value={systemSettings.timezone}
                      onChange={(e) => setSystemSettings({ ...systemSettings, timezone: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        border: "2px solid #e5e7eb",
                        borderRadius: "10px",
                        fontSize: "14px",
                        boxSizing: "border-box",
                        backgroundColor: "#ffffff",
                      }}
                    >
                      <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">America/New_York (EST)</option>
                      <option value="Europe/London">Europe/London (GMT)</option>
                    </select>
                  </div>

                  <button
                    onClick={handleSaveSystemSettings}
                    disabled={saving}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "12px 24px",
                      backgroundColor: saving ? "#a91d4a" : "#800020",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "10px",
                      fontSize: "14px",
                      fontWeight: 600,
                      cursor: saving ? "not-allowed" : "pointer",
                      width: "fit-content",
                      marginTop: "8px",
                    }}
                  >
                    <Save style={{ width: "18px", height: "18px" }} />
                    {saving ? "Saving..." : "Save Settings"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
