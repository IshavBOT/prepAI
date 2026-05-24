import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Mic,
  FileText,
  Briefcase,
  Map,
  TrendingUp,
  Upload,
  ArrowRight,
} from 'lucide-react';
import { getAnalyticsOverview } from '@/api/analyticsApi';
import { getResumes } from '@/api/resumeApi';
import { getLatestRoadmap } from '@/api/roadmapApi';
import StatCard from '@/components/DashboardCards/StatCard';
import AnalyticsChart from '@/components/AnalyticsChart/AnalyticsChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Common/ui/card';
import { Button } from '@/components/Common/ui/button';
import { Skeleton } from '@/components/Common/ui/skeleton';
import { useAuth } from '@/context/AuthContext';
import { scoreToPercent } from '@/utils/formatters';

const QUICK_ACTIONS = [
  { label: 'Upload Resume', icon: Upload, path: '/resume', color: 'text-blue-400' },
  { label: 'Analyze Job', icon: Briefcase, path: '/job-analysis', color: 'text-green-400' },
  { label: 'Start Interview', icon: Mic, path: '/interview', color: 'text-accent' },
  { label: 'Generate Roadmap', icon: Map, path: '/roadmap', color: 'text-purple-400' },
];

/** DashboardPage — overview with stats, charts, and quick actions */
export default function DashboardPage() {
  const { user } = useAuth();

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: getAnalyticsOverview,
  });

  const { data: resumes = [] } = useQuery({
    queryKey: ['resumes'],
    queryFn: getResumes,
  });

  const { data: roadmap } = useQuery({
    queryKey: ['roadmap'],
    queryFn: getLatestRoadmap,
    retry: false,
  });

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-bold mb-1">
          Welcome back{user?.email ? `, ${user.email.split('@')[0]}` : ''}
        </h1>
        <p className="text-muted">Here&apos;s your interview preparation overview</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {analyticsLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))
        ) : (
          <>
            <StatCard
              title="Total Interviews"
              value={analytics?.totalInterviews ?? 0}
              icon={Mic}
            />
            <StatCard
              title="Average Score"
              value={`${analytics?.averageScore?.toFixed(1) ?? 0}/10`}
              subtitle={`${scoreToPercent(analytics?.averageScore ?? 0)}% performance`}
              icon={TrendingUp}
            />
            <StatCard
              title="Resumes Uploaded"
              value={resumes.length}
              icon={FileText}
            />
            <StatCard
              title="Questions Answered"
              value={analytics?.totalQuestionsAnswered ?? 0}
              icon={Briefcase}
            />
          </>
        )}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_ACTIONS.map((action) => (
            <Link key={action.path} to={action.path}>
              <Card className="hover:border-accent/30 transition-all cursor-pointer group">
                <CardContent className="p-5 flex flex-col items-center text-center gap-3">
                  <div className="rounded-lg bg-card border border-border p-3 group-hover:border-accent/30 transition-all">
                    <action.icon className={`h-6 w-6 ${action.color}`} />
                  </div>
                  <span className="text-sm font-medium">{action.label}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <div className="lg:col-span-2">
          {analyticsLoading ? (
            <Skeleton className="h-80 rounded-xl" />
          ) : (
            <AnalyticsChart
              data={analytics?.recentTrend ?? []}
              title="Score Trends"
            />
          )}
        </div>

        {/* Roadmap Preview */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Roadmap Preview</CardTitle>
            <Link to="/roadmap">
              <Button variant="ghost" size="sm">
                View <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {roadmap ? (
              <div className="space-y-3">
                {['week1', 'week2', 'week3', 'week4'].map((week, i) => (
                  <div key={week} className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-bold shrink-0">
                      W{i + 1}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {roadmap[week]?.dsaTopics?.[0] || 'DSA Topics'}
                      </p>
                      <p className="text-xs text-muted">
                        {roadmap[week]?.estimatedDailyHours}h/day
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Map className="h-8 w-8 text-muted mx-auto mb-3" />
                <p className="text-sm text-muted mb-4">No roadmap yet</p>
                <Link to="/roadmap">
                  <Button size="sm">Generate Roadmap</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Weak Areas */}
      {analytics?.weakAreas?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Areas to Improve</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {analytics.weakAreas.map((area) => (
                <span
                  key={area}
                  className="px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
                >
                  {area}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
