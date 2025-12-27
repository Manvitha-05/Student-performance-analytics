"use client";

import { motion, useScroll, useTransform, useInView } from "framer-motion";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRef, useEffect, useState, memo } from "react";
import {
  BarChart3,
  Users,
  Calendar,
  FileText,
  Bell,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Award,
  BookOpen,
  Target,
  Zap,
  Shield,
  Globe,
  Activity,
  Brain,
  Rocket,
  LucideIcon,
} from "lucide-react";

// Lazy load heavy components
const AdvancedScene3D = dynamic(
  () => import("@/components/three/AdvancedScene3D"),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#800020] via-[#6d001a] to-[#5c0017]" />
    ),
  },
);

const LoadingScreen = dynamic(() => import("@/components/LoadingScreen"), {
  ssr: false,
});

// Types
interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  gradient: string;
}

interface Stat {
  value: number;
  suffix: string;
  label: string;
  icon: LucideIcon;
}

// Data
const FEATURES: Feature[] = [
  {
    icon: BarChart3,
    title: "Real-time Analytics",
    description:
      "Track student performance with dynamic charts and instant insights powered by AI.",
    gradient: "from-rose-500 to-pink-600",
  },
  {
    icon: Users,
    title: "Student Management",
    description:
      "Comprehensive profiles with academic history and behavioral analytics.",
    gradient: "from-violet-500 to-purple-600",
  },
  {
    icon: Calendar,
    title: "Attendance Tracking",
    description:
      "Monitor attendance patterns with ML-powered risk identification.",
    gradient: "from-blue-500 to-cyan-600",
  },
  {
    icon: FileText,
    title: "Automated Reports",
    description:
      "Generate beautiful PDF and Excel reports with intelligent templates.",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    icon: Bell,
    title: "Smart Alerts",
    description:
      "Get notified instantly about critical issues with priority ranking.",
    gradient: "from-amber-500 to-orange-600",
  },
  {
    icon: TrendingUp,
    title: "Performance Trends",
    description:
      "Analyze progress over time with comparative insights and modeling.",
    gradient: "from-red-500 to-rose-600",
  },
];

const STATS: Stat[] = [
  { value: 60, suffix: "+", label: "Students", icon: Users },
  { value: 4, suffix: "", label: "Classes", icon: GraduationCap },
  { value: 20, suffix: "", label: "Subjects", icon: BookOpen },
  { value: 95, suffix: "%", label: "Accuracy", icon: Target },
];

const BENEFITS = [
  "AI-powered predictive analytics",
  "Real-time collaboration & sync",
  "Automated smart workflows",
  "Advanced 3D visualizations",
  "Mobile-first design",
  "Enterprise-grade security",
];

const METRICS = [
  { value: 40, suffix: "%", label: "Time Saved", icon: Zap },
  { value: 25, suffix: "%", label: "Better Tracking", icon: Activity },
  { value: 90, suffix: "%", label: "Accuracy", icon: Target },
  { value: 100, suffix: "%", label: "Automated", icon: Rocket },
];

// Animated counter
const AnimatedCounter = memo(function AnimatedCounter({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

  useEffect(() => {
    if (!isInView) return;
    let current = 0;
    const increment = value / 40;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 40);
    return () => clearInterval(timer);
  }, [isInView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {count}
      {suffix}
    </span>
  );
});

// Main Component
export default function HomePage() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <>
      <LoadingScreen />

      <main className="min-h-screen bg-white">
        {/* ==================== HERO SECTION ==================== */}
        <section
          ref={heroRef}
          className="relative min-h-screen flex items-center justify-center overflow-hidden"
          style={{
            background:
              "linear-gradient(145deg, #800020 0%, #6d001a 40%, #5c0017 100%)",
          }}
        >
          <AdvancedScene3D />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#5c0017]/50 pointer-events-none" />

          {/* Hero Content */}
          <motion.div
            style={{ y: heroY, opacity: heroOpacity }}
            className="relative z-10 w-full"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="text-center"
              >
                {/* Badge */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm font-medium mb-8 backdrop-blur-sm"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Next-Gen Analytics Platform</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-xs font-semibold">
                    v2.0
                  </span>
                </motion.div>

                {/* Heading */}
                <motion.h1
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.7 }}
                  className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white leading-none tracking-tight mb-6"
                >
                  Transform
                  <br />
                  <span className="bg-gradient-to-r from-white via-pink-100 to-white bg-clip-text text-transparent">
                    Education
                  </span>
                </motion.h1>

                {/* Subtitle */}
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="text-lg sm:text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed"
                >
                  Harness{" "}
                  <span className="text-pink-200 font-semibold">
                    AI-powered analytics
                  </span>{" "}
                  to revolutionize student performance tracking and drive better
                  outcomes.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
                >
                  <Link href="/dashboard">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex items-center gap-2 px-8 py-4 bg-white text-[#800020] rounded-xl font-semibold text-base shadow-xl hover:shadow-2xl transition-shadow"
                    >
                      <Rocket className="w-5 h-5" />
                      Launch Dashboard
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  </Link>

                  <Link href="#features">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="px-8 py-4 border-2 border-white/30 text-white rounded-xl font-semibold text-base backdrop-blur-sm hover:bg-white/10 hover:border-white/50 transition-all"
                    >
                      Explore Features
                    </motion.button>
                  </Link>
                </motion.div>

                {/* Stats Grid */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.6 }}
                  className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
                >
                  {STATS.map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                      <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.7 + i * 0.1, duration: 0.4 }}
                        className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/15 hover:border-white/30 transition-all"
                      >
                        <Icon className="w-5 h-5 text-white/60 mb-2 mx-auto" />
                        <p className="text-3xl lg:text-4xl font-bold text-white">
                          <AnimatedCounter
                            value={stat.value}
                            suffix={stat.suffix}
                          />
                        </p>
                        <p className="text-xs text-white/70 font-medium uppercase tracking-wide mt-1">
                          {stat.label}
                        </p>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </motion.div>
            </div>
          </motion.div>

          {/* Scroll Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 0.8 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
          >
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="flex flex-col items-center gap-2"
            >
              <span className="text-white/50 text-xs font-medium uppercase tracking-wider">
                Scroll
              </span>
              <div className="w-5 h-8 rounded-full border-2 border-white/30 flex items-start justify-center p-1.5">
                <motion.div
                  animate={{ opacity: [0.3, 1, 0.3], y: [0, 6, 0] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="w-1 h-1.5 bg-white/70 rounded-full"
                />
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* ==================== FEATURES SECTION ==================== */}
        <section id="features" className="py-20 lg:py-28 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Section Header */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#800020]/10 text-[#800020] text-sm font-semibold mb-6">
                <Zap className="w-4 h-4" />
                Features
              </div>

              <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mb-4">
                Everything you need
              </h2>

              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                Powerful tools designed to transform how you track and improve
                student outcomes.
              </p>
            </motion.div>

            {/* Features Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {FEATURES.map((feature, i) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                  >
                    <div className="h-full bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg hover:border-[#800020]/20 transition-all duration-300 group">
                      {/* Icon */}
                      <div
                        className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.gradient} mb-4 shadow-lg`}
                      >
                        <Icon className="w-6 h-6 text-white" />
                      </div>

                      {/* Title */}
                      <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-[#800020] transition-colors">
                        {feature.title}
                      </h3>

                      {/* Description */}
                      <p className="text-gray-500 text-sm leading-relaxed">
                        {feature.description}
                      </p>

                      {/* Bottom line */}
                      <div
                        className={`h-1 bg-gradient-to-r ${feature.gradient} rounded-full mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================== BENEFITS SECTION ==================== */}
        <section className="py-20 lg:py-28 relative overflow-hidden">
          {/* Background */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(145deg, #800020 0%, #6d001a 40%, #5c0017 100%)",
            }}
          />
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
              backgroundSize: "32px 32px",
            }}
          />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              {/* Left Content */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-white text-sm font-semibold mb-6 border border-white/20">
                  <Award className="w-4 h-4" />
                  Why Us
                </div>

                <h2 className="text-4xl sm:text-5xl font-black text-white mb-4 leading-tight">
                  Built for the
                  <span className="block text-pink-200">Future</span>
                </h2>

                <p className="text-lg text-white/80 mb-8 leading-relaxed">
                  Next-generation analytics combining AI, real-time processing,
                  and beautiful design to deliver insights that drive results.
                </p>

                <div className="space-y-3">
                  {BENEFITS.map((benefit, i) => (
                    <motion.div
                      key={benefit}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: i * 0.08 }}
                      className="flex items-center gap-3 group"
                    >
                      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-white/15 flex items-center justify-center group-hover:bg-white/25 transition-colors">
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-white/90 font-medium group-hover:text-white transition-colors">
                        {benefit}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Right Metrics Grid */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6 }}
              >
                <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-white/20">
                  <div className="grid grid-cols-2 gap-4 sm:gap-6">
                    {METRICS.map((metric, i) => {
                      const Icon = metric.icon;
                      return (
                        <motion.div
                          key={metric.label}
                          initial={{ opacity: 0, scale: 0.9 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.4, delay: i * 0.1 }}
                          className="bg-white/5 rounded-2xl p-5 text-center border border-white/10 hover:border-white/25 hover:bg-white/10 transition-all"
                        >
                          <Icon className="w-6 h-6 text-pink-300 mx-auto mb-3" />
                          <p className="text-4xl font-bold text-white mb-1">
                            <AnimatedCounter
                              value={metric.value}
                              suffix={metric.suffix}
                            />
                          </p>
                          <p className="text-white/60 text-xs font-medium uppercase tracking-wide">
                            {metric.label}
                          </p>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ==================== CTA SECTION ==================== */}
        <section className="py-20 lg:py-28 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#800020]/5 via-[#a91d4a]/5 to-[#800020]/5 rounded-3xl blur-2xl" />

              <div className="relative bg-white rounded-3xl p-8 sm:p-12 lg:p-16 border border-gray-100 shadow-xl text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#800020]/10 text-[#800020] text-sm font-semibold mb-6">
                  <Target className="w-4 h-4" />
                  Get Started
                </div>

                <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mb-4">
                  Ready to Transform?
                </h2>

                <p className="text-lg text-gray-500 mb-8 max-w-2xl mx-auto">
                  Join educators making smarter, data-driven decisions that
                  improve student outcomes.
                </p>

                <Link href="/dashboard">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex items-center gap-2 px-10 py-4 bg-gradient-to-r from-[#800020] to-[#a91d4a] text-white rounded-xl font-semibold text-lg shadow-xl hover:shadow-2xl transition-shadow"
                  >
                    <Brain className="w-5 h-5" />
                    Launch Dashboard
                    <ArrowRight className="w-5 h-5" />
                  </motion.button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ==================== FOOTER ==================== */}
        <footer
          className="py-12 lg:py-16"
          style={{
            background: "linear-gradient(145deg, #800020 0%, #5c0017 100%)",
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center gap-6 text-center">
              {/* Logo */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="flex items-center gap-3"
              >
                <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur-sm">
                  <GraduationCap className="w-7 h-7 text-white" />
                </div>
                <span className="font-bold text-2xl text-white">
                  EduAnalytics
                </span>
              </motion.div>

              {/* Description */}
              <p className="text-white/70 max-w-md text-sm">
                Empowering educators with intelligent analytics to transform
                student success.
              </p>

              {/* Social Links */}
              <div className="flex items-center gap-3">
                {[Globe, BookOpen, Shield].map((Icon, i) => (
                  <motion.a
                    key={i}
                    href="#"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                  >
                    <Icon className="w-5 h-5 text-white" />
                  </motion.a>
                ))}
              </div>

              {/* Divider */}
              <div className="w-full max-w-md h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mt-4" />

              {/* Copyright */}
              <p className="text-white/50 text-xs">
                © 2024 EduAnalytics. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
