import { useQuery } from '@tanstack/react-query';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { TrendingUp, Mic, Target, AlertCircle } from 'lucide-react';
import { getAnalyticsOverview } from '@/api/analyticsApi';
import StatCard from '@/components/DashboardCards/StatCard';
import AnalyticsChart from '@/components/AnalyticsChart/AnalyticsChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Common/ui/card';
import { Skeleton } from '@/components/Common/ui/skeleton';

const DIFFICULTY_COLORS = ['#6D5DF6', '#8B7CF6', '#A78BFA', '#C4B5FD'];
const PIE_COLORS = ['#6D5DF6', '#10B981', '#F59E0B', '#EF4444', '#3B82F6'];

const chartTooltipStyle = {
  backgroundColor: '#111111',
  border: '1px solid #1F2937',
  borderRadius: '8px',
  color: '#FFFFFF',
};

/** AnalyticsPage — performance charts and interview statistics */
export default function AnalyticsPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: getAnalyticsOverview,
  });

  const topicData = Object.entries(analytics?.topicPerformance || {}).map(([topic, score]) => ({
    topic: topic.length > 15 ? `${topic.slice(0, 15)}...` : topic,
    score: parseFloat(score.toFixed(1)),
  }));

  const difficultyData = Object.entries(analytics?.difficultyStats || {}).map(([level, count]) => ({
    name: level,
    value: count,
  }));

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted text-sm">Track your interview performance over time</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Average Score"
          value={`${analytics?.averageScore?.toFixed(1) ?? 0}/10`}
          icon={TrendingUp}
        />
        <StatCard
          title="Total Interviews"
          value={analytics?.totalInterviews ?? 0}
          icon={Mic}
        />
        <StatCard
          title="Questions Answered"
          value={analytics?.totalQuestionsAnswered ?? 0}
          icon={Target}
        />
        <StatCard
          title="Weak Areas"
          value={analytics?.weakAreas?.length ?? 0}
          icon={AlertCircle}
        />
      </div>

      <AnalyticsChart data={analytics?.recentTrend ?? []} title="Performance Trend" />

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Topic Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Category Score Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {topicData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted text-sm">
                Complete interviews to see topic breakdown
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={topicData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                  <XAxis dataKey="topic" stroke="#9CA3AF" fontSize={11} angle={-20} textAnchor="end" height={60} />
                  <YAxis stroke="#9CA3AF" fontSize={12} domain={[0, 10]} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="score" fill="#6D5DF6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Difficulty Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Difficulty Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {difficultyData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted text-sm">
                No difficulty data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={difficultyData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {difficultyData.map((_, index) => (
                      <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={chartTooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Weak Areas */}
      {analytics?.weakAreas?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Focus Areas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-3 gap-4">
              {analytics.weakAreas.map((area, i) => (
                <div
                  key={area}
                  className="rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-center"
                >
                  <div
                    className="h-10 w-10 rounded-full mx-auto mb-2 flex items-center justify-center text-sm font-bold"
                    style={{ backgroundColor: `${DIFFICULTY_COLORS[i]}20`, color: DIFFICULTY_COLORS[i] }}
                  >
                    {i + 1}
                  </div>
                  <p className="text-sm font-medium">{area}</p>
                  <p className="text-xs text-muted mt-1">Avg score below 6</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
