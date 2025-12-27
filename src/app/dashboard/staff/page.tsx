"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Header } from "@/components/dashboard/Header";
import {
  UserPlus,
  Search,
  Edit2,
  Trash2,
  Mail,
  Phone,
  BookOpen,
  X,
  Check,
  AlertCircle,
} from "lucide-react";

interface Staff {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  department: string | null;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    isActive: boolean;
  };
  subjects: Array<{
    subject: {
      id: string;
      name: string;
      code: string;
      class: {
        name: string;
        section: string;
      };
    };
  }>;
}

interface Subject {
  id: string;
  name: string;
  code: string;
  class: {
    name: string;
    section: string;
  };
}

export default function StaffManagementPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    employeeId: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    department: "",
    subjectIds: [] as string[],
  });

  useEffect(() => {
    fetchStaff();
    fetchSubjects();
  }, []);

  const fetchStaff = async () => {
    try {
      const res = await fetch("/api/admin/staff");
      if (res.ok) {
        const data = await res.json();
        setStaff(data);
      }
    } catch (error) {
      console.error("Error fetching staff:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async () => {
    try {
      const res = await fetch("/api/subjects");
      if (res.ok) {
        const data = await res.json();
        setSubjects(data.subjects || []);
      }
    } catch (error) {
      console.error("Error fetching subjects:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const url = editingStaff
        ? `/api/admin/staff/${editingStaff.id}`
        : "/api/admin/staff";
      const method = editingStaff ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setSuccess(
          editingStaff
            ? "Staff updated successfully!"
            : "Staff created successfully!",
        );
        fetchStaff();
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
    }
  };

  const handleDelete = async (staffId: string) => {
    if (!confirm("Are you sure you want to delete this staff member?")) return;

    try {
      const res = await fetch(`/api/admin/staff/${staffId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchStaff();
      }
    } catch (error) {
      console.error("Error deleting staff:", error);
    }
  };

  const openEditModal = (staffMember: Staff) => {
    setEditingStaff(staffMember);
    setFormData({
      employeeId: staffMember.employeeId,
      firstName: staffMember.firstName,
      lastName: staffMember.lastName,
      email: staffMember.email,
      password: "",
      phone: staffMember.phone || "",
      department: staffMember.department || "",
      subjectIds: staffMember.subjects.map((s) => s.subject.id),
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      employeeId: "",
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      phone: "",
      department: "",
      subjectIds: [],
    });
    setEditingStaff(null);
    setError("");
  };

  const filteredStaff = staff.filter(
    (s) =>
      s.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.employeeId.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="p-6">
      <Header
        title="Staff Management"
        subtitle="Manage staff members and their subject assignments"
      />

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
            placeholder="Search staff..."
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

        {/* Add Staff Button */}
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
          <UserPlus style={{ width: "1.25rem", height: "1.25rem" }} />
          Add Staff
        </button>
      </div>

      {/* Staff List */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "3rem" }}>Loading...</div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {filteredStaff.map((staffMember) => (
            <motion.div
              key={staffMember.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "1rem",
                padding: "1.5rem",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                border: "1px solid #e5e7eb",
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "1rem" }}
                >
                  <div
                    style={{
                      width: "3rem",
                      height: "3rem",
                      borderRadius: "50%",
                      backgroundColor: "#800020",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: "1.25rem",
                    }}
                  >
                    {staffMember.firstName.charAt(0)}
                  </div>
                  <div>
                    <h3
                      style={{
                        fontWeight: 600,
                        color: "#1f2937",
                        marginBottom: "0.25rem",
                      }}
                    >
                      {staffMember.firstName} {staffMember.lastName}
                    </h3>
                    <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                      {staffMember.employeeId}
                    </p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    onClick={() => openEditModal(staffMember)}
                    style={{
                      padding: "0.5rem",
                      backgroundColor: "#f3f4f6",
                      border: "none",
                      borderRadius: "0.5rem",
                      cursor: "pointer",
                    }}
                  >
                    <Edit2
                      style={{
                        width: "1rem",
                        height: "1rem",
                        color: "#6b7280",
                      }}
                    />
                  </button>
                  <button
                    onClick={() => handleDelete(staffMember.id)}
                    style={{
                      padding: "0.5rem",
                      backgroundColor: "#fef2f2",
                      border: "none",
                      borderRadius: "0.5rem",
                      cursor: "pointer",
                    }}
                  >
                    <Trash2
                      style={{
                        width: "1rem",
                        height: "1rem",
                        color: "#dc2626",
                      }}
                    />
                  </button>
                </div>
              </div>

              {/* Contact Info */}
              <div style={{ marginBottom: "1rem" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "0.5rem",
                  }}
                >
                  <Mail
                    style={{ width: "1rem", height: "1rem", color: "#9ca3af" }}
                  />
                  <span style={{ fontSize: "0.875rem", color: "#4b5563" }}>
                    {staffMember.email}
                  </span>
                </div>
                {staffMember.phone && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <Phone
                      style={{
                        width: "1rem",
                        height: "1rem",
                        color: "#9ca3af",
                      }}
                    />
                    <span style={{ fontSize: "0.875rem", color: "#4b5563" }}>
                      {staffMember.phone}
                    </span>
                  </div>
                )}
              </div>

              {/* Department */}
              {staffMember.department && (
                <div
                  style={{
                    display: "inline-block",
                    padding: "0.25rem 0.75rem",
                    backgroundColor: "#fdf2f4",
                    color: "#800020",
                    borderRadius: "9999px",
                    fontSize: "0.75rem",
                    fontWeight: 500,
                    marginBottom: "1rem",
                  }}
                >
                  {staffMember.department}
                </div>
              )}

              {/* Subjects */}
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "0.5rem",
                  }}
                >
                  <BookOpen
                    style={{ width: "1rem", height: "1rem", color: "#800020" }}
                  />
                  <span
                    style={{
                      fontSize: "0.875rem",
                      fontWeight: 500,
                      color: "#374151",
                    }}
                  >
                    Assigned Subjects
                  </span>
                </div>
                <div
                  style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}
                >
                  {staffMember.subjects.length > 0 ? (
                    staffMember.subjects.map((s) => (
                      <span
                        key={s.subject.id}
                        style={{
                          padding: "0.25rem 0.5rem",
                          backgroundColor: "#f3f4f6",
                          borderRadius: "0.375rem",
                          fontSize: "0.75rem",
                          color: "#4b5563",
                        }}
                      >
                        {s.subject.name} ({s.subject.class.name}{" "}
                        {s.subject.class.section})
                      </span>
                    ))
                  ) : (
                    <span style={{ fontSize: "0.75rem", color: "#9ca3af" }}>
                      No subjects assigned
                    </span>
                  )}
                </div>
              </div>

              {/* Status */}
              <div
                style={{
                  marginTop: "1rem",
                  paddingTop: "1rem",
                  borderTop: "1px solid #e5e7eb",
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.25rem",
                    padding: "0.25rem 0.5rem",
                    backgroundColor: staffMember.user.isActive
                      ? "#dcfce7"
                      : "#fef2f2",
                    color: staffMember.user.isActive ? "#16a34a" : "#dc2626",
                    borderRadius: "9999px",
                    fontSize: "0.75rem",
                    fontWeight: 500,
                  }}
                >
                  {staffMember.user.isActive ? (
                    <Check style={{ width: "0.75rem", height: "0.75rem" }} />
                  ) : (
                    <X style={{ width: "0.75rem", height: "0.75rem" }} />
                  )}
                  {staffMember.user.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {filteredStaff.length === 0 && !loading && (
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            color: "#6b7280",
          }}
        >
          No staff members found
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
                {editingStaff ? "Edit Staff" : "Add New Staff"}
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
                <X
                  style={{
                    width: "1.25rem",
                    height: "1.25rem",
                    color: "#6b7280",
                  }}
                />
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
                <AlertCircle
                  style={{ width: "1rem", height: "1rem", color: "#dc2626" }}
                />
                <span style={{ color: "#dc2626", fontSize: "0.875rem" }}>
                  {error}
                </span>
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
                <Check
                  style={{ width: "1rem", height: "1rem", color: "#16a34a" }}
                />
                <span style={{ color: "#16a34a", fontSize: "0.875rem" }}>
                  {success}
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: "grid", gap: "1rem" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "1rem",
                  }}
                >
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
                      First Name *
                    </label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) =>
                        setFormData({ ...formData, firstName: e.target.value })
                      }
                      required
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
                      Last Name *
                    </label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) =>
                        setFormData({ ...formData, lastName: e.target.value })
                      }
                      required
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
                    Employee ID *
                  </label>
                  <input
                    type="text"
                    value={formData.employeeId}
                    onChange={(e) =>
                      setFormData({ ...formData, employeeId: e.target.value })
                    }
                    required
                    disabled={!!editingStaff}
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "2px solid #e5e7eb",
                      borderRadius: "0.5rem",
                      fontSize: "0.95rem",
                      boxSizing: "border-box",
                      backgroundColor: editingStaff ? "#f3f4f6" : "#ffffff",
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
                    Email *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    required
                    disabled={!!editingStaff}
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "2px solid #e5e7eb",
                      borderRadius: "0.5rem",
                      fontSize: "0.95rem",
                      boxSizing: "border-box",
                      backgroundColor: editingStaff ? "#f3f4f6" : "#ffffff",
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
                    Password{" "}
                    {editingStaff ? "(leave blank to keep current)" : "*"}
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    required={!editingStaff}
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
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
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
                    Department
                  </label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) =>
                      setFormData({ ...formData, department: e.target.value })
                    }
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
                    Assigned Subjects
                  </label>
                  <div
                    style={{
                      border: "2px solid #e5e7eb",
                      borderRadius: "0.5rem",
                      padding: "0.5rem",
                      maxHeight: "200px",
                      overflowY: "auto",
                    }}
                  >
                    {subjects.length === 0 ? (
                      <p
                        style={{
                          fontSize: "0.875rem",
                          color: "#9ca3af",
                          textAlign: "center",
                          padding: "1rem",
                        }}
                      >
                        No subjects available. Please create subjects first.
                      </p>
                    ) : (
                      subjects.map((subject) => (
                        <label
                          key={subject.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            padding: "0.5rem",
                            cursor: "pointer",
                            borderRadius: "0.25rem",
                            backgroundColor: formData.subjectIds.includes(subject.id)
                              ? "#fdf2f4"
                              : "transparent",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={formData.subjectIds.includes(subject.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData({
                                  ...formData,
                                  subjectIds: [
                                    ...formData.subjectIds,
                                    subject.id,
                                  ],
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  subjectIds: formData.subjectIds.filter(
                                    (id) => id !== subject.id,
                                  ),
                                });
                              }
                            }}
                            style={{
                              width: "1rem",
                              height: "1rem",
                              accentColor: "#800020",
                            }}
                          />
                          <span
                            style={{ fontSize: "0.875rem", color: "#374151" }}
                          >
                            {subject.name} ({subject.class.name}{" "}
                            {subject.class.section})
                          </span>
                        </label>
                      ))
                    )}
                  </div>
                  {formData.subjectIds.length > 0 && (
                    <p
                      style={{
                        fontSize: "0.75rem",
                        color: "#6b7280",
                        marginTop: "0.5rem",
                      }}
                    >
                      {formData.subjectIds.length} subject(s) selected
                    </p>
                  )}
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
                  style={{
                    padding: "0.75rem 1.5rem",
                    backgroundColor: "#800020",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "0.5rem",
                    fontWeight: 500,
                    cursor: "pointer",
                  }}
                >
                  {editingStaff ? "Update Staff" : "Add Staff"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
