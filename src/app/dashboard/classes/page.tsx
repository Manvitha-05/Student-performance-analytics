"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Header } from "@/components/dashboard/Header";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Users,
  BookOpen,
  GraduationCap,
  X,
  Check,
  AlertCircle,
  Layers,
  Calendar,
} from "lucide-react";

interface Class {
  id: string;
  name: string;
  section: string;
  year: number;
  teacher: string | null;
  studentCount: number;
  subjectCount: number;
}

interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export default function ClassesPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    section: "",
    year: new Date().getFullYear(),
    teacherId: "",
  });

  useEffect(() => {
    fetchClasses();
    fetchTeachers();
  }, []);

  const fetchClasses = async () => {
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
  };

  const fetchTeachers = async () => {
    try {
      const res = await fetch("/api/teachers");
      if (res.ok) {
        const data = await res.json();
        setTeachers(data.teachers || []);
      }
    } catch (error) {
      console.error("Error fetching teachers:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const url = editingClass
        ? `/api/classes/${editingClass.id}`
        : "/api/classes";
      const method = editingClass ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setSuccess(
          editingClass
            ? "Class updated successfully!"
            : "Class created successfully!"
        );
        fetchClasses();
        setTimeout(() => {
          setShowModal(false);
          resetForm();
          setSuccess("");
        }, 1500);
      } else {
        const data = await res.json();
        setError(data.error || "An error occurred");
      }
    } catch (error) {
      setError("An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (classId: string) => {
    if (!confirm("Are you sure you want to delete this class? This will also affect all associated students and subjects.")) {
      return;
    }

    try {
      const res = await fetch(`/api/classes/${classId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchClasses();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete class");
      }
    } catch (error) {
      console.error("Error deleting class:", error);
      alert("Failed to delete class");
    }
  };

  const openEditModal = (cls: Class) => {
    setEditingClass(cls);
    setFormData({
      name: cls.name,
      section: cls.section,
      year: cls.year,
      teacherId: "",
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      section: "",
      year: new Date().getFullYear(),
      teacherId: "",
    });
    setEditingClass(null);
    setError("");
  };

  const filteredClasses = classes.filter(
    (cls) =>
      cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.section.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalStudents = classes.reduce((sum, cls) => sum + cls.studentCount, 0);
  const totalSubjects = classes.reduce((sum, cls) => sum + cls.subjectCount, 0);

  return (
    <div className="p-6">
      <Header
        title="Class Management"
        subtitle="Manage classes, sections, and their assignments"
      />

      {/* Stats Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "20px",
          marginBottom: "24px",
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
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
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "4px", backgroundColor: "#800020" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ fontSize: "13px", fontWeight: 500, color: "#6b7280", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Total Classes
              </p>
              <p style={{ fontSize: "32px", fontWeight: 700, color: "#111827", lineHeight: 1 }}>{classes.length}</p>
            </div>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#fdf2f4",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Layers style={{ width: "24px", height: "24px", color: "#800020" }} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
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
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "4px", backgroundColor: "#2563eb" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ fontSize: "13px", fontWeight: 500, color: "#6b7280", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Total Students
              </p>
              <p style={{ fontSize: "32px", fontWeight: 700, color: "#111827", lineHeight: 1 }}>{totalStudents}</p>
            </div>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#eff6ff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Users style={{ width: "24px", height: "24px", color: "#2563eb" }} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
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
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "4px", backgroundColor: "#059669" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ fontSize: "13px", fontWeight: 500, color: "#6b7280", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Total Subjects
              </p>
              <p style={{ fontSize: "32px", fontWeight: 700, color: "#111827", lineHeight: 1 }}>{totalSubjects}</p>
            </div>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#ecfdf5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <BookOpen style={{ width: "24px", height: "24px", color: "#059669" }} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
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
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "4px", backgroundColor: "#d97706" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ fontSize: "13px", fontWeight: 500, color: "#6b7280", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Academic Year
              </p>
              <p style={{ fontSize: "32px", fontWeight: 700, color: "#111827", lineHeight: 1 }}>{new Date().getFullYear()}</p>
            </div>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#fffbeb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Calendar style={{ width: "24px", height: "24px", color: "#d97706" }} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Actions Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.5rem",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        {/* Search */}
        <div style={{ position: "relative", flex: "1", maxWidth: "400px" }}>
          <Search
            style={{
              position: "absolute",
              left: "1rem",
              top: "50%",
              transform: "translateY(-50%)",
              width: "1.25rem",
              height: "1.25rem",
              color: "#9ca3af",
            }}
          />
          <input
            type="text"
            placeholder="Search classes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%",
              padding: "0.75rem 1rem 0.75rem 3rem",
              border: "2px solid #e5e7eb",
              borderRadius: "0.75rem",
              fontSize: "0.95rem",
              outline: "none",
            }}
          />
        </div>

        {/* Add Class Button */}
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.75rem 1.5rem",
            backgroundColor: "#800020",
            color: "#ffffff",
            border: "none",
            borderRadius: "0.75rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Plus style={{ width: "1.25rem", height: "1.25rem" }} />
          Add Class
        </button>
      </div>

      {/* Classes Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            style={{
              width: "48px",
              height: "48px",
              border: "4px solid #f3f4f6",
              borderTopColor: "#800020",
              borderRadius: "50%",
              margin: "0 auto",
            }}
          />
        </div>
      ) : filteredClasses.length === 0 ? (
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
              backgroundColor: "#fdf2f4",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
            }}
          >
            <GraduationCap style={{ width: "40px", height: "40px", color: "#800020" }} />
          </div>
          <h3 style={{ fontSize: "20px", fontWeight: 600, color: "#111827", marginBottom: "8px" }}>
            {searchTerm ? "No Classes Found" : "No Classes Yet"}
          </h3>
          <p style={{ fontSize: "15px", color: "#6b7280" }}>
            {searchTerm
              ? "Try adjusting your search criteria"
              : "Get started by creating your first class"}
          </p>
        </motion.div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {filteredClasses.map((cls, index) => (
            <motion.div
              key={cls.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                overflow: "hidden",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                border: "1px solid #f3f4f6",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 12px 24px rgba(128,0,32,0.15)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
              }}
            >
              {/* Header */}
              <div
                style={{
                  background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
                  padding: "20px",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    right: "-20px",
                    top: "-20px",
                    width: "80px",
                    height: "80px",
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.1)",
                  }}
                />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", position: "relative", zIndex: 1 }}>
                  <div>
                    <h3 style={{ fontSize: "22px", fontWeight: 700, color: "#ffffff", marginBottom: "4px" }}>
                      {cls.name}
                    </h3>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 12px",
                        backgroundColor: "rgba(255,255,255,0.2)",
                        borderRadius: "20px",
                        fontSize: "13px",
                        fontWeight: 600,
                        color: "#ffffff",
                      }}
                    >
                      Section {cls.section}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      onClick={() => openEditModal(cls)}
                      style={{
                        padding: "8px",
                        backgroundColor: "rgba(255,255,255,0.2)",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        transition: "background 0.2s",
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.3)"}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.2)"}
                    >
                      <Edit2 style={{ width: "16px", height: "16px", color: "#ffffff" }} />
                    </button>
                    <button
                      onClick={() => handleDelete(cls.id)}
                      style={{
                        padding: "8px",
                        backgroundColor: "rgba(255,255,255,0.2)",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        transition: "background 0.2s",
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(220,38,38,0.8)"}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.2)"}
                    >
                      <Trash2 style={{ width: "16px", height: "16px", color: "#ffffff" }} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div style={{ padding: "20px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
                  <div
                    style={{
                      padding: "14px",
                      borderRadius: "12px",
                      backgroundColor: "#eff6ff",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", marginBottom: "6px" }}>
                      <Users style={{ width: "16px", height: "16px", color: "#2563eb" }} />
                      <span style={{ fontSize: "12px", color: "#6b7280" }}>Students</span>
                    </div>
                    <p style={{ fontSize: "24px", fontWeight: 700, color: "#2563eb" }}>{cls.studentCount}</p>
                  </div>
                  <div
                    style={{
                      padding: "14px",
                      borderRadius: "12px",
                      backgroundColor: "#ecfdf5",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", marginBottom: "6px" }}>
                      <BookOpen style={{ width: "16px", height: "16px", color: "#059669" }} />
                      <span style={{ fontSize: "12px", color: "#6b7280" }}>Subjects</span>
                    </div>
                    <p style={{ fontSize: "24px", fontWeight: 700, color: "#059669" }}>{cls.subjectCount}</p>
                  </div>
                </div>

                <div
                  style={{
                    padding: "12px",
                    borderRadius: "10px",
                    backgroundColor: "#f9fafb",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Calendar style={{ width: "16px", height: "16px", color: "#6b7280" }} />
                    <span style={{ fontSize: "13px", color: "#6b7280" }}>Year</span>
                  </div>
                  <span style={{ fontSize: "14px", fontWeight: 600, color: "#374151" }}>{cls.year}</span>
                </div>

                {cls.teacher && (
                  <div
                    style={{
                      marginTop: "12px",
                      padding: "12px",
                      borderRadius: "10px",
                      backgroundColor: "#fdf2f4",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <div
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "50%",
                        backgroundColor: "#800020",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#ffffff",
                        fontWeight: 600,
                        fontSize: "12px",
                      }}
                    >
                      {cls.teacher.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div>
                      <p style={{ fontSize: "12px", color: "#6b7280" }}>Class Teacher</p>
                      <p style={{ fontSize: "14px", fontWeight: 500, color: "#374151" }}>{cls.teacher}</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 50,
            padding: "1rem",
          }}
          onClick={() => setShowModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "1rem",
              padding: "2rem",
              width: "100%",
              maxWidth: "500px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1.5rem",
              }}
            >
              <h2
                style={{
                  fontSize: "1.25rem",
                  fontWeight: 700,
                  color: "#1f2937",
                }}
              >
                {editingClass ? "Edit Class" : "Add New Class"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  padding: "0.5rem",
                  backgroundColor: "#f3f4f6",
                  border: "none",
                  borderRadius: "0.5rem",
                  cursor: "pointer",
                }}
              >
                <X style={{ width: "1.25rem", height: "1.25rem", color: "#6b7280" }} />
              </button>
            </div>

            {error && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.75rem",
                  backgroundColor: "#fef2f2",
                  border: "1px solid #fecaca",
                  borderRadius: "0.5rem",
                  marginBottom: "1rem",
                }}
              >
                <AlertCircle style={{ width: "1rem", height: "1rem", color: "#dc2626" }} />
                <span style={{ color: "#dc2626", fontSize: "0.875rem" }}>{error}</span>
              </div>
            )}

            {success && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.75rem",
                  backgroundColor: "#dcfce7",
                  border: "1px solid #bbf7d0",
                  borderRadius: "0.5rem",
                  marginBottom: "1rem",
                }}
              >
                <Check style={{ width: "1rem", height: "1rem", color: "#16a34a" }} />
                <span style={{ color: "#16a34a", fontSize: "0.875rem" }}>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: "grid", gap: "1rem" }}>
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.875rem",
                      fontWeight: 500,
                      color: "#374151",
                      marginBottom: "0.5rem",
                    }}
                  >
                    Class Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="e.g., B.Tech CSE"
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "2px solid #e5e7eb",
                      borderRadius: "0.5rem",
                      fontSize: "0.95rem",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "0.875rem",
                        fontWeight: 500,
                        color: "#374151",
                        marginBottom: "0.5rem",
                      }}
                    >
                      Section *
                    </label>
                    <input
                      type="text"
                      value={formData.section}
                      onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                      required
                      placeholder="e.g., A"
                      style={{
                        width: "100%",
                        padding: "0.75rem",
                        border: "2px solid #e5e7eb",
                        borderRadius: "0.5rem",
                        fontSize: "0.95rem",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "0.875rem",
                        fontWeight: 500,
                        color: "#374151",
                        marginBottom: "0.5rem",
                      }}
                    >
                      Year *
                    </label>
                    <input
                      type="number"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                      required
                      min={2020}
                      max={2030}
                      style={{
                        width: "100%",
                        padding: "0.75rem",
                        border: "2px solid #e5e7eb",
                        borderRadius: "0.5rem",
                        fontSize: "0.95rem",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.875rem",
                      fontWeight: 500,
                      color: "#374151",
                      marginBottom: "0.5rem",
                    }}
                  >
                    Class Teacher (Optional)
                  </label>
                  <select
                    value={formData.teacherId}
                    onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "2px solid #e5e7eb",
                      borderRadius: "0.5rem",
                      fontSize: "0.95rem",
                      boxSizing: "border-box",
                      backgroundColor: "#ffffff",
                    }}
                  >
                    <option value="">Select Teacher</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.firstName} {teacher.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "1rem",
                  marginTop: "1.5rem",
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: "0.75rem 1.5rem",
                    backgroundColor: "#f3f4f6",
                    color: "#374151",
                    border: "none",
                    borderRadius: "0.5rem",
                    fontWeight: 500,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: "0.75rem 1.5rem",
                    backgroundColor: submitting ? "#a91d4a" : "#800020",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "0.5rem",
                    fontWeight: 500,
                    cursor: submitting ? "not-allowed" : "pointer",
                  }}
                >
                  {submitting
                    ? editingClass
                      ? "Updating..."
                      : "Creating..."
                    : editingClass
                    ? "Update Class"
                    : "Create Class"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
