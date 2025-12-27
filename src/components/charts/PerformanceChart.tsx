"use client";

import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";

interface PerformanceChartProps {
  data: Array<{
    name: string;
    average: number;
    highest: number;
    lowest: number;
  }>;
  title?: string;
}

export function PerformanceChart({
  data,
  title = "Performance Trends",
}: PerformanceChartProps) {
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
            <AreaChart
              data={data}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorAverage" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#800020" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#800020" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorHighest" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorLowest" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a91d4a" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#a91d4a" stopOpacity={0} />
                </linearGradient>
              </defs>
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
                domain={[0, 100]}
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
              <Legend />
              <Area
                type="monotone"
                dataKey="highest"
                stroke="#10b981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorHighest)"
                name="Highest"
              />
              <Area
                type="monotone"
                dataKey="average"
                stroke="#800020"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorAverage)"
                name="Average"
              />
              <Area
                type="monotone"
                dataKey="lowest"
                stroke="#a91d4a"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorLowest)"
                name="Lowest"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </CardContent>
    </Card>
  );
}
