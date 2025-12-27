"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  GraduationCap,
  BarChart3,
  Users,
  Calendar,
  FileText,
  Bell,
  TrendingUp,
  ArrowRight,
  CheckCircle,
  Shield,
  Zap,
  ChevronRight,
  Star,
  Quote,
  Menu,
  X,
} from "lucide-react";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#ffffff",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Navigation */}
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          backgroundColor: scrolled ? "rgba(255,255,255,0.95)" : "transparent",
          backdropFilter: scrolled ? "blur(10px)" : "none",
          borderBottom: scrolled ? "1px solid #e5e7eb" : "none",
          transition: "all 0.3s ease",
        }}
      >
        <div
          style={{
            maxWidth: "1280px",
            margin: "0 auto",
            padding: "0 24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: "72px",
            }}
          >
            {/* Logo */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 14px rgba(128, 0, 32, 0.3)",
                }}
              >
                <GraduationCap style={{ width: "26px", height: "26px", color: "#ffffff" }} />
              </div>
              <span
                style={{
                  fontSize: "22px",
                  fontWeight: 700,
                  color: scrolled ? "#1f2937" : "#800020",
                }}
              >
                EduAnalytics
              </span>
            </div>

            {/* Desktop Navigation */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "32px",
              }}
              className="desktop-nav"
            >
              <a
                href="#features"
                style={{
                  color: scrolled ? "#4b5563" : "#374151",
                  textDecoration: "none",
                  fontWeight: 500,
                  fontSize: "15px",
                }}
              >
                Features
              </a>
              <a
                href="#testimonials"
                style={{
                  color: scrolled ? "#4b5563" : "#374151",
                  textDecoration: "none",
                  fontWeight: 500,
                  fontSize: "15px",
                }}
              >
                Testimonials
              </a>
              <a
                href="#pricing"
                style={{
                  color: scrolled ? "#4b5563" : "#374151",
                  textDecoration: "none",
                  fontWeight: 500,
                  fontSize: "15px",
                }}
              >
                Pricing
              </a>
              <Link
                href="/login"
                style={{
                  padding: "10px 24px",
                  backgroundColor: "#800020",
                  color: "#ffffff",
                  borderRadius: "10px",
                  textDecoration: "none",
                  fontWeight: 600,
                  fontSize: "15px",
                  boxShadow: "0 4px 14px rgba(128, 0, 32, 0.25)",
                  transition: "all 0.2s ease",
                }}
              >
                Sign In
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{
                display: "none",
                padding: "8px",
                backgroundColor: "transparent",
                border: "none",
                cursor: "pointer",
                color: "#374151",
              }}
              className="mobile-menu-btn"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div
            style={{
              position: "absolute",
              top: "72px",
              left: 0,
              right: 0,
              backgroundColor: "#ffffff",
              borderBottom: "1px solid #e5e7eb",
              padding: "16px 24px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <a href="#features" style={{ color: "#374151", textDecoration: "none", fontWeight: 500 }}>
              Features
            </a>
            <a href="#testimonials" style={{ color: "#374151", textDecoration: "none", fontWeight: 500 }}>
              Testimonials
            </a>
            <a href="#pricing" style={{ color: "#374151", textDecoration: "none", fontWeight: 500 }}>
              Pricing
            </a>
            <Link
              href="/login"
              style={{
                padding: "12px 24px",
                backgroundColor: "#800020",
                color: "#ffffff",
                borderRadius: "10px",
                textDecoration: "none",
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              Sign In
            </Link>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section
        style={{
          position: "relative",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          background: "linear-gradient(135deg, #fdf2f4 0%, #ffffff 50%, #f0f9ff 100%)",
          overflow: "hidden",
        }}
      >
        {/* Background Pattern */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `radial-gradient(circle at 1px 1px, #e5e7eb 1px, transparent 0)`,
            backgroundSize: "40px 40px",
            opacity: 0.5,
          }}
        />

        {/* Decorative Elements */}
        <div
          style={{
            position: "absolute",
            top: "10%",
            right: "10%",
            width: "400px",
            height: "400px",
            background: "linear-gradient(135deg, rgba(128,0,32,0.08) 0%, transparent 70%)",
            borderRadius: "50%",
            filter: "blur(60px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "10%",
            left: "5%",
            width: "300px",
            height: "300px",
            background: "linear-gradient(135deg, rgba(59,130,246,0.08) 0%, transparent 70%)",
            borderRadius: "50%",
            filter: "blur(60px)",
          }}
        />

        <div
          style={{
            position: "relative",
            maxWidth: "1280px",
            margin: "0 auto",
            padding: "120px 24px 80px",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "64px",
              alignItems: "center",
            }}
          >
            {/* Left Content */}
            <div>
              {/* Badge */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "8px 16px",
                  backgroundColor: "rgba(128,0,32,0.1)",
                  borderRadius: "100px",
                  marginBottom: "24px",
                }}
              >
                <Zap style={{ width: "16px", height: "16px", color: "#800020" }} />
                <span style={{ fontSize: "14px", fontWeight: 600, color: "#800020" }}>
                  Trusted by 500+ Schools
                </span>
              </div>

              {/* Heading */}
              <h1
                style={{
                  fontSize: "clamp(36px, 5vw, 60px)",
                  fontWeight: 800,
                  color: "#111827",
                  lineHeight: 1.1,
                  marginBottom: "24px",
                }}
              >
                Transform Student
                <br />
                <span
                  style={{
                    background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Performance Tracking
                </span>
              </h1>

              {/* Subtitle */}
              <p
                style={{
                  fontSize: "18px",
                  color: "#6b7280",
                  lineHeight: 1.7,
                  marginBottom: "32px",
                  maxWidth: "500px",
                }}
              >
                The all-in-one platform for schools to track attendance, monitor academic
                performance, generate reports, and drive student success with data-driven insights.
              </p>

              {/* CTA Buttons */}
              <div style={{ display: "flex", gap: "16px", marginBottom: "48px" }}>
                <Link
                  href="/login"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "16px 32px",
                    backgroundColor: "#800020",
                    color: "#ffffff",
                    borderRadius: "12px",
                    textDecoration: "none",
                    fontWeight: 600,
                    fontSize: "16px",
                    boxShadow: "0 8px 24px rgba(128, 0, 32, 0.3)",
                    transition: "all 0.2s ease",
                  }}
                >
                  Get Started Free
                  <ArrowRight style={{ width: "20px", height: "20px" }} />
                </Link>
                <Link
                  href="/dashboard"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "16px 32px",
                    backgroundColor: "#ffffff",
                    color: "#374151",
                    borderRadius: "12px",
                    textDecoration: "none",
                    fontWeight: 600,
                    fontSize: "16px",
                    border: "2px solid #e5e7eb",
                    transition: "all 0.2s ease",
                  }}
                >
                  View Demo
                </Link>
              </div>

              {/* Trust Indicators */}
              <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <CheckCircle style={{ width: "20px", height: "20px", color: "#10b981" }} />
                  <span style={{ fontSize: "14px", color: "#6b7280" }}>Free 14-day trial</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Shield style={{ width: "20px", height: "20px", color: "#10b981" }} />
                  <span style={{ fontSize: "14px", color: "#6b7280" }}>Secure & Private</span>
                </div>
              </div>
            </div>

            {/* Right Content - Dashboard Preview */}
            <div style={{ position: "relative" }}>
              <div
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "24px",
                  padding: "24px",
                  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)",
                  border: "1px solid #e5e7eb",
                }}
              >
                {/* Mini Dashboard Header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "24px",
                  }}
                >
                  <div>
                    <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#111827", margin: 0 }}>
                      Dashboard Overview
                    </h3>
                    <p style={{ fontSize: "14px", color: "#6b7280", margin: "4px 0 0" }}>
                      Real-time analytics
                    </p>
                  </div>
                  <div
                    style={{
                      padding: "8px 16px",
                      backgroundColor: "#dcfce7",
                      borderRadius: "100px",
                      color: "#166534",
                      fontSize: "13px",
                      fontWeight: 600,
                    }}
                  >
                    Live Data
                  </div>
                </div>

                {/* Stats Grid */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "16px",
                    marginBottom: "24px",
                  }}
                >
                  {[
                    { label: "Total Students", value: "2,458", change: "+12%", color: "#800020" },
                    { label: "Avg Attendance", value: "94.2%", change: "+3%", color: "#059669" },
                    { label: "Pass Rate", value: "89.5%", change: "+5%", color: "#2563eb" },
                    { label: "Active Staff", value: "48", change: "+2", color: "#7c3aed" },
                  ].map((stat, index) => (
                    <div
                      key={index}
                      style={{
                        padding: "20px",
                        backgroundColor: "#f9fafb",
                        borderRadius: "16px",
                        border: "1px solid #f3f4f6",
                      }}
                    >
                      <p
                        style={{
                          fontSize: "13px",
                          color: "#6b7280",
                          margin: "0 0 8px",
                          fontWeight: 500,
                        }}
                      >
                        {stat.label}
                      </p>
                      <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                        <span
                          style={{
                            fontSize: "28px",
                            fontWeight: 700,
                            color: stat.color,
                          }}
                        >
                          {stat.value}
                        </span>
                        <span
                          style={{
                            fontSize: "13px",
                            color: "#10b981",
                            fontWeight: 600,
                          }}
                        >
                          {stat.change}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Mini Chart Placeholder */}
                <div
                  style={{
                    height: "120px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "16px",
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "space-around",
                    padding: "16px",
                    gap: "8px",
                  }}
                >
                  {[65, 45, 80, 55, 70, 90, 60, 75, 85, 50, 95, 70].map((height, i) => (
                    <div
                      key={i}
                      style={{
                        width: "100%",
                        height: `${height}%`,
                        backgroundColor: i === 10 ? "#800020" : "#e5e7eb",
                        borderRadius: "6px",
                        transition: "all 0.3s ease",
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Floating Card */}
              <div
                style={{
                  position: "absolute",
                  bottom: "-30px",
                  left: "-40px",
                  backgroundColor: "#ffffff",
                  borderRadius: "16px",
                  padding: "16px 20px",
                  boxShadow: "0 10px 40px rgba(0, 0, 0, 0.12)",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  border: "1px solid #f3f4f6",
                }}
              >
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "12px",
                    backgroundColor: "#dcfce7",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <TrendingUp style={{ width: "24px", height: "24px", color: "#166534" }} />
                </div>
                <div>
                  <p style={{ fontSize: "14px", fontWeight: 600, color: "#111827", margin: 0 }}>
                    Performance Up
                  </p>
                  <p style={{ fontSize: "24px", fontWeight: 700, color: "#166534", margin: 0 }}>
                    +23%
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{ padding: "120px 24px", backgroundColor: "#ffffff" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          {/* Section Header */}
          <div style={{ textAlign: "center", marginBottom: "80px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 16px",
                backgroundColor: "rgba(128,0,32,0.1)",
                borderRadius: "100px",
                marginBottom: "16px",
              }}
            >
              <span style={{ fontSize: "14px", fontWeight: 600, color: "#800020" }}>
                POWERFUL FEATURES
              </span>
            </div>
            <h2
              style={{
                fontSize: "clamp(32px, 4vw, 48px)",
                fontWeight: 800,
                color: "#111827",
                marginBottom: "16px",
              }}
            >
              Everything you need to succeed
            </h2>
            <p
              style={{
                fontSize: "18px",
                color: "#6b7280",
                maxWidth: "600px",
                margin: "0 auto",
              }}
            >
              Comprehensive tools designed to streamline education management and improve student
              outcomes.
            </p>
          </div>

          {/* Features Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
              gap: "32px",
            }}
          >
            {[
              {
                icon: BarChart3,
                title: "Real-time Analytics",
                description:
                  "Interactive dashboards with live data visualization. Track performance metrics, attendance trends, and academic progress at a glance.",
                color: "#800020",
              },
              {
                icon: Users,
                title: "Student Management",
                description:
                  "Complete student profiles with academic history, attendance records, guardian information, and performance tracking all in one place.",
                color: "#2563eb",
              },
              {
                icon: Calendar,
                title: "Attendance Tracking",
                description:
                  "Digital attendance management with automated alerts for chronic absenteeism. Generate reports and identify at-risk students early.",
                color: "#059669",
              },
              {
                icon: FileText,
                title: "Report Generation",
                description:
                  "One-click PDF and Excel report generation. Create progress reports, class summaries, and custom analytics exports.",
                color: "#7c3aed",
              },
              {
                icon: Bell,
                title: "Smart Alerts",
                description:
                  "Automated notifications for low attendance, declining grades, and important deadlines. Stay proactive with intelligent alerts.",
                color: "#ea580c",
              },
              {
                icon: TrendingUp,
                title: "Performance Insights",
                description:
                  "AI-powered insights to identify learning gaps, predict outcomes, and recommend interventions for struggling students.",
                color: "#0891b2",
              },
            ].map((feature, index) => (
              <div
                key={index}
                style={{
                  padding: "32px",
                  backgroundColor: "#ffffff",
                  borderRadius: "20px",
                  border: "1px solid #e5e7eb",
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.1)";
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.borderColor = feature.color;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = "none";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = "#e5e7eb";
                }}
              >
                <div
                  style={{
                    width: "56px",
                    height: "56px",
                    borderRadius: "14px",
                    backgroundColor: `${feature.color}15`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "20px",
                  }}
                >
                  <feature.icon style={{ width: "28px", height: "28px", color: feature.color }} />
                </div>
                <h3
                  style={{
                    fontSize: "20px",
                    fontWeight: 700,
                    color: "#111827",
                    marginBottom: "12px",
                  }}
                >
                  {feature.title}
                </h3>
                <p style={{ fontSize: "15px", color: "#6b7280", lineHeight: 1.7, margin: 0 }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section
        style={{
          padding: "80px 24px",
          background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
        }}
      >
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "48px",
              textAlign: "center",
            }}
          >
            {[
              { value: "500+", label: "Schools" },
              { value: "50,000+", label: "Students Tracked" },
              { value: "98%", label: "Satisfaction Rate" },
              { value: "24/7", label: "Support Available" },
            ].map((stat, index) => (
              <div key={index}>
                <p
                  style={{
                    fontSize: "48px",
                    fontWeight: 800,
                    color: "#ffffff",
                    margin: "0 0 8px",
                  }}
                >
                  {stat.value}
                </p>
                <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.8)", margin: 0 }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section
        id="testimonials"
        style={{ padding: "120px 24px", backgroundColor: "#f9fafb" }}
      >
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          {/* Section Header */}
          <div style={{ textAlign: "center", marginBottom: "64px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 16px",
                backgroundColor: "rgba(128,0,32,0.1)",
                borderRadius: "100px",
                marginBottom: "16px",
              }}
            >
              <Star style={{ width: "16px", height: "16px", color: "#800020", fill: "#800020" }} />
              <span style={{ fontSize: "14px", fontWeight: 600, color: "#800020" }}>
                TESTIMONIALS
              </span>
            </div>
            <h2
              style={{
                fontSize: "clamp(32px, 4vw, 48px)",
                fontWeight: 800,
                color: "#111827",
                marginBottom: "16px",
              }}
            >
              Loved by educators everywhere
            </h2>
          </div>

          {/* Testimonials Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
              gap: "32px",
            }}
          >
            {[
              {
                quote:
                  "EduAnalytics has completely transformed how we track student progress. The insights we get are invaluable for early intervention.",
                name: "Dr. Priya Sharma",
                role: "Principal, Delhi Public School",
                avatar: "PS",
              },
              {
                quote:
                  "The automated reports save our staff hours every week. It's like having an extra administrative team member.",
                name: "Rajesh Kumar",
                role: "Academic Coordinator, St. Mary's",
                avatar: "RK",
              },
              {
                quote:
                  "Finally, a system that's both powerful and easy to use. Our teachers adopted it instantly without any training.",
                name: "Anita Desai",
                role: "IT Director, International School",
                avatar: "AD",
              },
            ].map((testimonial, index) => (
              <div
                key={index}
                style={{
                  padding: "32px",
                  backgroundColor: "#ffffff",
                  borderRadius: "20px",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                  border: "1px solid #f3f4f6",
                }}
              >
                {/* Stars */}
                <div style={{ display: "flex", gap: "4px", marginBottom: "20px" }}>
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      style={{ width: "20px", height: "20px", color: "#fbbf24", fill: "#fbbf24" }}
                    />
                  ))}
                </div>

                {/* Quote */}
                <p
                  style={{
                    fontSize: "16px",
                    color: "#374151",
                    lineHeight: 1.8,
                    marginBottom: "24px",
                  }}
                >
                  "{testimonial.quote}"
                </p>

                {/* Author */}
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: "16px",
                    }}
                  >
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p style={{ fontSize: "16px", fontWeight: 600, color: "#111827", margin: 0 }}>
                      {testimonial.name}
                    </p>
                    <p style={{ fontSize: "14px", color: "#6b7280", margin: "4px 0 0" }}>
                      {testimonial.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: "120px 24px", backgroundColor: "#ffffff" }}>
        <div
          style={{
            maxWidth: "900px",
            margin: "0 auto",
            textAlign: "center",
            padding: "64px",
            background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
            borderRadius: "32px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Background Pattern */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.1) 1px, transparent 0)`,
              backgroundSize: "32px 32px",
            }}
          />

          <div style={{ position: "relative", zIndex: 1 }}>
            <h2
              style={{
                fontSize: "clamp(28px, 4vw, 42px)",
                fontWeight: 800,
                color: "#ffffff",
                marginBottom: "16px",
              }}
            >
              Ready to transform your institution?
            </h2>
            <p
              style={{
                fontSize: "18px",
                color: "rgba(255,255,255,0.85)",
                marginBottom: "32px",
                maxWidth: "500px",
                marginLeft: "auto",
                marginRight: "auto",
              }}
            >
              Join hundreds of schools already using EduAnalytics to drive better student outcomes.
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "16px",
                flexWrap: "wrap",
              }}
            >
              <Link
                href="/login"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "16px 32px",
                  backgroundColor: "#ffffff",
                  color: "#800020",
                  borderRadius: "12px",
                  textDecoration: "none",
                  fontWeight: 700,
                  fontSize: "16px",
                  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.2)",
                }}
              >
                Start Free Trial
                <ChevronRight style={{ width: "20px", height: "20px" }} />
              </Link>
              <Link
                href="/dashboard"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "16px 32px",
                  backgroundColor: "transparent",
                  color: "#ffffff",
                  borderRadius: "12px",
                  textDecoration: "none",
                  fontWeight: 600,
                  fontSize: "16px",
                  border: "2px solid rgba(255,255,255,0.3)",
                }}
              >
                View Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          padding: "64px 24px 32px",
          backgroundColor: "#111827",
        }}
      >
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "32px",
              paddingBottom: "32px",
              borderBottom: "1px solid #374151",
            }}
          >
            {/* Logo */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <GraduationCap style={{ width: "26px", height: "26px", color: "#ffffff" }} />
              </div>
              <div>
                <span style={{ fontSize: "20px", fontWeight: 700, color: "#ffffff" }}>
                  EduAnalytics
                </span>
                <p style={{ fontSize: "13px", color: "#9ca3af", margin: "2px 0 0" }}>
                  Student Performance Platform
                </p>
              </div>
            </div>

            {/* Links */}
            <div style={{ display: "flex", gap: "32px" }}>
              <Link
                href="/login"
                style={{ color: "#9ca3af", textDecoration: "none", fontSize: "15px" }}
              >
                Login
              </Link>
              <Link
                href="/dashboard"
                style={{ color: "#9ca3af", textDecoration: "none", fontSize: "15px" }}
              >
                Dashboard
              </Link>
              <a
                href="#features"
                style={{ color: "#9ca3af", textDecoration: "none", fontSize: "15px" }}
              >
                Features
              </a>
              <a
                href="#testimonials"
                style={{ color: "#9ca3af", textDecoration: "none", fontSize: "15px" }}
              >
                Testimonials
              </a>
            </div>
          </div>

          {/* Copyright */}
          <div
            style={{
              paddingTop: "32px",
              textAlign: "center",
            }}
          >
            <p style={{ fontSize: "14px", color: "#6b7280", margin: 0 }}>
              © 2024 EduAnalytics. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* CSS for responsive design */}
      <style jsx global>{`
        @media (max-width: 1024px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-menu-btn {
            display: block !important;
          }
        }
        @media (max-width: 768px) {
          section > div > div[style*="grid-template-columns: 1fr 1fr"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
