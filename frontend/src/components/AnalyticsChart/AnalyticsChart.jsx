import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Common/ui/card';

const chartTooltipStyle = {
  backgroundColor: '#111111',
  border: '1px solid #1F2937',
  borderRadius: '8px',
  color: '#FFFFFF',
};

/** AnalyticsChart — performance trend line chart */
export default function AnalyticsChart({ data = [], title = 'Performance Trend' }) {
  const chartData = data.map((item) => ({
    date: item.date,
    score: item.averageScore,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-muted text-sm">
            No performance data yet. Complete an interview to see trends.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
              <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} />
              <YAxis stroke="#9CA3AF" fontSize={12} domain={[0, 10]} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#6D5DF6"
                strokeWidth={2}
                dot={{ fill: '#6D5DF6', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
