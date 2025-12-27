'use client';

import { motion } from 'framer-motion';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

interface SubjectComparisonProps {
  data: Array<{
    subject: string;
    score: number;
    classAverage: number;
  }>;
  title?: string;
  studentName?: string;
}

export function SubjectComparison({ data, title = 'Subject Performance', studentName }: SubjectComparisonProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {studentName && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Comparing {studentName} with class average
          </p>
        )}
      </CardHeader>
      <CardContent>
        <motion.div
          initial={{ opacity: 0, rotate: -10 }}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ duration: 0.6 }}
          className="h-80"
        >
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
              <PolarGrid stroke="#374151" strokeOpacity={0.3} />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: '#9ca3af', fontSize: 12 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                tick={{ fill: '#9ca3af', fontSize: 10 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(17, 24, 39, 0.9)',
                  border: 'none',
                  borderRadius: '12px',
                }}
              />
              <Radar
                name="Class Average"
                dataKey="classAverage"
                stroke="#9ca3af"
                fill="#9ca3af"
                fillOpacity={0.2}
                strokeWidth={2}
              />
              <Radar
                name="Student Score"
                dataKey="score"
                stroke="#800020"
                fill="#800020"
                fillOpacity={0.4}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
        <div className="flex justify-center gap-6 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#800020]" />
            <span className="text-sm text-gray-600">Student</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-500" />
            <span className="text-sm text-gray-600">Class Average</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
