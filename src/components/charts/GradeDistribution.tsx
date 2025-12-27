"use client";

import { motion } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";

interface GradeDistributionProps {
  data: Array<{
    grade: string;
    count: number;
  }>;
  title?: string;
}

const GRADE_COLORS: Record<string, string> = {
  "A+": "#059669",
  A: "#10b981",
  "B+": "#84cc16",
  B: "#eab308",
  C: "#f97316",
  D: "#a91d4a",
  F: "#800020",
};

export function GradeDistribution({
  data,
  title = "Grade Distribution",
}: GradeDistributionProps) {
  const chartData = data.map((item) => ({
    name: item.grade,
    value: item.count,
    color: GRADE_COLORS[item.grade] || "#6b7280",
  }));

  return (
    <Card className="h-full bg-white border border-gray-100 shadow-lg">
      <CardHeader>
        <CardTitle className="text-gray-900">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="h-72"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
                animationDuration={800}
                animationBegin={0}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  boxShadow: "0 4px 6px -1px rgba(128, 0, 32, 0.1)",
                }}
                formatter={(value, name) => [
                  `${value} students`,
                  `Grade ${name}`,
                ]}
              />
              <Legend
                layout="horizontal"
                align="center"
                verticalAlign="bottom"
                formatter={(value) => (
                  <span className="text-sm text-gray-600">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </CardContent>
    </Card>
  );
}
