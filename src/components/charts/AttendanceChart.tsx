"use client";

import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";

interface AttendanceChartProps {
  data: Array<{
    name: string;
    present: number;
    absent: number;
    late: number;
  }>;
  title?: string;
}

export function AttendanceChart({
  data,
  title = "Attendance Overview",
}: AttendanceChartProps) {
  return (
    <Card className="h-full bg-white border border-gray-100 shadow-lg">
      <CardHeader>
        <CardTitle className="text-gray-900">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="h-80"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e5e7eb"
                opacity={0.8}
              />
              <XAxis
                dataKey="name"
                stroke="#6b7280"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#6b7280"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  boxShadow: "0 4px 6px -1px rgba(128, 0, 32, 0.1)",
                }}
                labelStyle={{ color: "#1f2937", fontWeight: "bold" }}
                itemStyle={{ color: "#6b7280" }}
              />
              <Bar
                dataKey="present"
                stackId="a"
                fill="#10b981"
                radius={[0, 0, 0, 0]}
                name="Present"
              />
              <Bar
                dataKey="late"
                stackId="a"
                fill="#f59e0b"
                radius={[0, 0, 0, 0]}
                name="Late"
              />
              <Bar
                dataKey="absent"
                stackId="a"
                fill="#800020"
                radius={[4, 4, 0, 0]}
                name="Absent"
              />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </CardContent>
    </Card>
  );
}

interface AttendancePieProps {
  present: number;
  absent: number;
  late: number;
  excused: number;
}

export function AttendanceDonut({
  present,
  absent,
  late,
  excused,
}: AttendancePieProps) {
  const total = present + absent + late + excused;
  const hasData = total > 0;

  const data = [
    { name: "Present", value: present, color: "#10b981" },
    { name: "Late", value: late, color: "#f59e0b" },
    { name: "Excused", value: excused, color: "#800020" },
    { name: "Absent", value: absent, color: "#a91d4a" },
  ];

  return (
    <Card className="bg-white border border-gray-100 shadow-lg">
      <CardHeader>
        <CardTitle className="text-gray-900">Attendance Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center gap-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative w-40 h-40"
          >
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              {hasData ? (
                data.reduce(
                  (acc, item) => {
                    const percentage = (item.value / total) * 100;
                    const dashArray = `${percentage} ${100 - percentage}`;
                    const dashOffset = -acc.offset;

                    acc.elements.push(
                      <circle
                        key={item.name}
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke={item.color}
                        strokeWidth="12"
                        strokeDasharray={dashArray}
                        strokeDashoffset={dashOffset}
                        className="transition-all duration-500"
                      />,
                    );

                    acc.offset += percentage;
                    return acc;
                  },
                  { elements: [] as React.ReactElement[], offset: 0 },
                ).elements
              ) : (
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="12"
                />
              )}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {hasData ? Math.round((present / total) * 100) : 0}%
                </p>
                <p className="text-xs text-gray-500">Attendance</p>
              </div>
            </div>
          </motion.div>
          <div className="space-y-3">
            {data.map((item) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2"
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-gray-600">
                  {item.name}: {item.value}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
