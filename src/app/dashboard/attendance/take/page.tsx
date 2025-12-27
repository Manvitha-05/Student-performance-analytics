"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import {
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Save,
  ArrowLeft,
  UserCheck,
  CalendarDays,
  Check,
} from "lucide-react";
import { Header } from "@/components/dashboard/Header";
import Link from "next/link";

type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";

interface Student {
  id: string;
  rollNumber: string;
  firstName: string;
  lastName: string;
}

interface ClassOption {
  id: string;
  name: string;
  section: string;
}

interface AttendanceRecord {
  studentId: string;
  status: AttendanceStatus;
  remarks: string;
}

export default function TakeAttendancePage() {
  const { data: session } = useSession();
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [attendance, setAttendance] = useState<Record<string, AttendanceRecord>>({});
  const [loading, setLoading] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Fetch classes on mount
  useEffect(() => {
    async function fetchClasses() {
      setLoading(true);
      try {
        const res = await fetch("/api/classes");
        if (res.ok) {
          const data = await res.json();
          setClasses(data.classes || []);
        }
      } catch (error) {
        console.error("Error fetching classes:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchClasses();
  }, []);

  // Fetch students when class changes
  useEffect(() => {
    if (!selectedClass) {
      setStudents([]);
      setAttendance({});
      return;
    }

    async function fetchStudents() {
      setLoadingStudents(true);
      try {
        const res = await fetch(`/api/students?classId=${selectedClass}`);
        if (res.ok) {
          const data = await res.json();
          const studentList = data.students || [];
          setStudents(studentList);

          // Initialize attendance for all students as PRESENT
          const initialAttendance: Record<string, AttendanceRecord> = {};
          studentList.forEach((student: Student) => {
            initialAttendance[student.id] = {
              studentId: student.id,
              status: "PRESENT",
              remarks: "",
            };
          });
          setAttendance(initialAttendance);
        }
      } catch (error) {
        console.error("Error fetching students:", error);
      } finally {
        setLoadingStudents(false);
      }
    }
    fetchStudents();
  }, [selectedClass]);

  const updateAttendance = (studentId: string, status: AttendanceStatus) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status,
      },
    }));
  };

  const updateRemarks = (studentId: string, remarks: string) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        remarks,
      },
    }));
  };

  const markAllAs = (status: AttendanceStatus) => {
    const updated: Record<string, AttendanceRecord> = {};
    students.forEach((student) => {
      updated[student.id] = {
        ...attendance[student.id],
        status,
      };
    });
    setAttendance(updated);
  };

  const handleSubmit = async () => {
    if (!selectedClass || !selectedDate) {
      setError("Please select a class and date");
      return;
    }

    if (Object.keys(attendance).length === 0) {
      setError("No attendance records to submit");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId: selectedClass,
          date: selectedDate,
          attendanceRecords: Object.values(attendance),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setSuccess(`Attendance recorded successfully for ${data.count} students!`);
        setTimeout(() => setSuccess(""), 5000);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to record attendance");
      }
    } catch (error) {
      setError("Failed to record attendance");
    } finally {
      setSaving(false);
    }
  };

  const getStatusCounts = () => {
    const counts = { PRESENT: 0, ABSENT: 0, LATE: 0, EXCUSED: 0 };
    Object.values(attendance).forEach((record) => {
      counts[record.status]++;
    });
    return counts;
  };

  const counts = getStatusCounts();

  const statusButtons: {
    status: AttendanceStatus;
    label: string;
    color: string;
    bgColor: string;
    icon: React.ComponentType<{ style?: React.CSSProperties }>;
  }[] = [
    { status: "PRESENT", label: "Present", color: "#059669", bgColor: "#ecfdf5", icon: CheckCircle },
    { status: "ABSENT", label: "Absent", color: "#dc2626", bgColor: "#fef2f2", icon: XCircle },
    { status: "LATE", label: "Late", color: "#d97706", bgColor: "#fffbeb", icon: Clock },
    { status: "EXCUSED", label: "Excused", color: "#2563eb", bgColor: "#eff6ff", icon: AlertCircle },
  ];

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <Header
        title="Take Attendance"
        subtitle="Record daily attendance for your classes"
      />

      <div style={{ padding: "24px 32px", maxWidth: "1400px", margin: "0 auto" }}>
        {/* Back Link */}
        <Link
          href="/dashboard/attendance"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            color: "#6b7280",
            textDecoration: "none",
            fontSize: "14px",
            marginBottom: "20px",
          }}
        >
          <ArrowLeft style={{ width: "16px", height: "16px" }} />
          Back to Attendance Overview
        </Link>

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            borderRadius: "20px",
            background: "linear-gradient(135deg, #800020 0%, #a91d4a 50%, #c73e67 100%)",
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
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <UserCheck style={{ width: "28px", height: "28px", color: "#ffffff" }} />
            <div>
              <h2 style={{ fontSize: "28px", fontWeight: 700, color: "#ffffff", margin: 0 }}>
                Mark Attendance
              </h2>
              <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.8)", marginTop: "4px" }}>
                Select a class and date to record student attendance
              </p>
            </div>
          </div>
        </motion.div>

        {/* Success/Error Messages */}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "16px 20px",
              backgroundColor: "#dcfce7",
              border: "1px solid #bbf7d0",
              borderRadius: "12px",
              marginBottom: "20px",
            }}
          >
            <Check style={{ width: "20px", height: "20px", color: "#16a34a" }} />
            <span style={{ color: "#16a34a", fontSize: "15px", fontWeight: 500 }}>{success}</span>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "16px 20px",
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "12px",
              marginBottom: "20px",
            }}
          >
            <AlertCircle style={{ width: "20px", height: "20px", color: "#dc2626" }} />
            <span style={{ color: "#dc2626", fontSize: "15px", fontWeight: 500 }}>{error}</span>
          </motion.div>
        )}

        {/* Filters Row */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            padding: "24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            border: "1px solid #f3f4f6",
            marginBottom: "24px",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "20px", alignItems: "end" }}>
            <div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "14px",
                  fontWeight: 500,
                  color: "#374151",
                  marginBottom: "8px",
                }}
              >
                <Users style={{ width: "16px", height: "16px" }} />
                Select Class
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  fontSize: "14px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "10px",
                  outline: "none",
                  backgroundColor: "#ffffff",
                  cursor: "pointer",
                }}
              >
                <option value="">Choose a class...</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} - {c.section}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "14px",
                  fontWeight: 500,
                  color: "#374151",
                  marginBottom: "8px",
                }}
              >
                <CalendarDays style={{ width: "16px", height: "16px" }} />
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                max={new Date().toISOString().split("T")[0]}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  fontSize: "14px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "10px",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={saving || students.length === 0}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "12px 24px",
                backgroundColor: saving || students.length === 0 ? "#d1d5db" : "#800020",
                color: "#ffffff",
                border: "none",
                borderRadius: "10px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: saving || students.length === 0 ? "not-allowed" : "pointer",
                height: "fit-content",
              }}
            >
              <Save style={{ width: "18px", height: "18px" }} />
              {saving ? "Saving..." : "Save Attendance"}
            </button>
          </div>
        </motion.div>

        {/* Quick Actions */}
        {students.length > 0 && (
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
            <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
              <span style={{ fontSize: "14px", fontWeight: 500, color: "#374151" }}>
                Quick Actions:
              </span>
              <div style={{ display: "flex", gap: "12px" }}>
                {statusButtons.map((btn) => (
                  <button
                    key={btn.status}
                    onClick={() => markAllAs(btn.status)}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "8px",
                      border: `1px solid ${btn.color}20`,
                      backgroundColor: btn.bgColor,
                      color: btn.color,
                      fontSize: "13px",
                      fontWeight: 500,
                      cursor: "pointer",
                    }}
                  >
                    Mark All {btn.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: "16px" }}>
              {statusButtons.map((btn) => (
                <div
                  key={btn.status}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <span
                    style={{
                      width: "24px",
                      height: "24px",
                      borderRadius: "6px",
                      backgroundColor: btn.bgColor,
                      color: btn.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "12px",
                      fontWeight: 600,
                    }}
                  >
                    {counts[btn.status]}
                  </span>
                  <span style={{ fontSize: "13px", color: "#6b7280" }}>{btn.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Students List */}
        {loadingStudents ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "60px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
            }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              style={{
                width: "40px",
                height: "40px",
                border: "4px solid #f3f4f6",
                borderTopColor: "#800020",
                borderRadius: "50%",
              }}
            />
          </div>
        ) : students.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #f3f4f6",
              overflow: "hidden",
            }}
          >
            {/* Table Header */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "80px 1fr 2fr 1fr",
                padding: "16px 24px",
                backgroundColor: "#f9fafb",
                borderBottom: "1px solid #e5e7eb",
                fontSize: "12px",
                fontWeight: 600,
                color: "#6b7280",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              <div>Roll No</div>
              <div>Student Name</div>
              <div>Attendance Status</div>
              <div>Remarks</div>
            </div>

            {/* Table Body */}
            <div style={{ maxHeight: "500px", overflowY: "auto" }}>
              {students.map((student, index) => (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.02 }}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "80px 1fr 2fr 1fr",
                    padding: "16px 24px",
                    alignItems: "center",
                    backgroundColor: index % 2 === 0 ? "#ffffff" : "#f9fafb",
                    borderBottom: "1px solid #f3f4f6",
                  }}
                >
                  <div style={{ fontSize: "14px", fontWeight: 500, color: "#374151" }}>
                    {student.rollNumber}
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "8px",
                        background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#ffffff",
                        fontWeight: 600,
                        fontSize: "13px",
                      }}
                    >
                      {student.firstName[0]}
                      {student.lastName[0]}
                    </div>
                    <span style={{ fontSize: "14px", fontWeight: 500, color: "#111827" }}>
                      {student.firstName} {student.lastName}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: "8px" }}>
                    {statusButtons.map((btn) => {
                      const Icon = btn.icon;
                      const isSelected = attendance[student.id]?.status === btn.status;
                      return (
                        <button
                          key={btn.status}
                          onClick={() => updateAttendance(student.id, btn.status)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "8px 14px",
                            borderRadius: "8px",
                            border: isSelected ? `2px solid ${btn.color}` : "2px solid transparent",
                            backgroundColor: isSelected ? btn.bgColor : "#f3f4f6",
                            color: isSelected ? btn.color : "#6b7280",
                            fontSize: "13px",
                            fontWeight: 500,
                            cursor: "pointer",
                            transition: "all 0.2s",
                          }}
                        >
                          <Icon style={{ width: "14px", height: "14px" }} />
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="text"
                    placeholder="Add remarks..."
                    value={attendance[student.id]?.remarks || ""}
                    onChange={(e) => updateRemarks(student.id, e.target.value)}
                    style={{
                      padding: "8px 12px",
                      fontSize: "13px",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      outline: "none",
                      width: "100%",
                    }}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : selectedClass ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "60px",
              textAlign: "center",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            }}
          >
            <Users style={{ width: "48px", height: "48px", color: "#d1d5db", margin: "0 auto 16px" }} />
            <h3 style={{ fontSize: "18px", fontWeight: 600, color: "#374151", marginBottom: "8px" }}>
              No Students Found
            </h3>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              There are no students enrolled in this class yet.
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "60px",
              textAlign: "center",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            }}
          >
            <Calendar style={{ width: "48px", height: "48px", color: "#d1d5db", margin: "0 auto 16px" }} />
            <h3 style={{ fontSize: "18px", fontWeight: 600, color: "#374151", marginBottom: "8px" }}>
              Select a Class
            </h3>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Choose a class from the dropdown above to view and mark attendance.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
