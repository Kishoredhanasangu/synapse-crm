import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/common/Badge';
import { Card, CardHeader } from '@/components/common/Card';
import type { WeeklyActivityPoint } from '@/types/dashboard';

interface WeeklyActivityChartProps {
  data: WeeklyActivityPoint[];
}

export function WeeklyActivityChart({ data }: WeeklyActivityChartProps) {
  return (
    <Card>
      <CardHeader
        title="Weekly Operations Overview"
        subtitle="Emails, invoices, and meetings tracked (sample distribution)"
        action={<Badge variant="neutral">Sample</Badge>}
      />
      <div className="h-64 w-full px-3 pb-4 pt-5">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              width={28}
            />
            <Tooltip
              cursor={{ fill: '#f8fafc' }}
              contentStyle={{
                backgroundColor: '#ffffff',
                borderColor: '#e2e8f0',
                borderRadius: '0.5rem',
                fontSize: '12px',
                boxShadow: '0 4px 12px -2px rgba(15, 23, 42, 0.08)',
              }}
            />
            <Bar dataKey="emails" name="Emails" fill="#2563eb" radius={[4, 4, 0, 0]} />
            <Bar dataKey="invoices" name="Invoices" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            <Bar dataKey="meetings" name="Meetings" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
