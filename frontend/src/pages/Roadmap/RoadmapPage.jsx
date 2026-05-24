import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Map, Loader2, CheckCircle, Clock, BookOpen, Code, Rocket } from 'lucide-react';
import { generateRoadmap, getLatestRoadmap } from '@/api/roadmapApi';
import EmptyState from '@/components/EmptyState/EmptyState';
import { Button } from '@/components/Common/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Common/ui/card';
import { Badge } from '@/components/Common/ui/badge';
import { Skeleton } from '@/components/Common/ui/skeleton';
import { Progress } from '@/components/Common/ui/progress';

const WEEK_LABELS = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
const WEEK_KEYS = ['week1', 'week2', 'week3', 'week4'];

/** RoadmapPage — 4-week personalized learning timeline */
export default function RoadmapPage() {
  const queryClient = useQueryClient();
  const [completedTasks, setCompletedTasks] = useState({});

  const { data: roadmap, isLoading, isError } = useQuery({
    queryKey: ['roadmap'],
    queryFn: getLatestRoadmap,
    retry: false,
  });

  const generateMutation = useMutation({
    mutationFn: generateRoadmap,
    onSuccess: (data) => {
      queryClient.setQueryData(['roadmap'], data);
      toast.success('Roadmap generated successfully!');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to generate roadmap');
    },
  });

  const toggleTask = (weekKey, taskIndex) => {
    const key = `${weekKey}-${taskIndex}`;
    setCompletedTasks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getWeekProgress = (weekKey) => {
    const week = roadmap?.[weekKey];
    if (!week) return 0;
    const tasks = [
      ...(week.dsaTopics || []),
      ...(week.systemDesignTopics || []),
      week.practicalProject,
    ].filter(Boolean);
    const completed = tasks.filter((_, i) => completedTasks[`${weekKey}-${i}`]).length;
    return tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  };

  const overallProgress = roadmap
    ? Math.round(WEEK_KEYS.reduce((sum, key) => sum + getWeekProgress(key), 0) / 4)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Learning Roadmap</h1>
          <p className="text-muted text-sm">Your personalized 4-week interview preparation plan</p>
        </div>
        <Button
          onClick={() => generateMutation.mutate()}
          disabled={generateMutation.isPending}
        >
          {generateMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Map className="h-4 w-4" />
              {roadmap ? 'Regenerate Roadmap' : 'Generate Roadmap'}
            </>
          )}
        </Button>
      </div>

      {roadmap && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm text-accent font-bold">{overallProgress}%</span>
            </div>
            <Progress value={overallProgress} className="h-2" />
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : isError || !roadmap ? (
        <EmptyState
          icon={Map}
          title="No roadmap yet"
          description="Upload a resume and analyze a job description first, then generate your personalized roadmap."
          actionLabel="Generate Roadmap"
          onAction={() => generateMutation.mutate()}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {WEEK_KEYS.map((weekKey, weekIndex) => {
            const week = roadmap[weekKey];
            const progress = getWeekProgress(weekKey);

            return (
              <motion.div
                key={weekKey}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: weekIndex * 0.1 }}
              >
                <Card className="h-full hover:border-accent/20 transition-all">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{WEEK_LABELS[weekIndex]}</CardTitle>
                      <Badge variant="secondary" className="gap-1">
                        <Clock className="h-3 w-3" />
                        {week.estimatedDailyHours}h/day
                      </Badge>
                    </div>
                    <Progress value={progress} className="h-1.5 mt-2" />
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* DSA Topics */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Code className="h-4 w-4 text-accent" />
                        <span className="text-sm font-medium">DSA Topics</span>
                      </div>
                      <ul className="space-y-1.5">
                        {week.dsaTopics?.map((topic, i) => (
                          <li key={topic}>
                            <button
                              onClick={() => toggleTask(weekKey, i)}
                              className="flex items-center gap-2 text-sm text-muted hover:text-foreground w-full text-left"
                            >
                              <CheckCircle
                                className={`h-4 w-4 shrink-0 ${
                                  completedTasks[`${weekKey}-${i}`]
                                    ? 'text-green-400 fill-green-400/20'
                                    : 'text-border'
                                }`}
                              />
                              {topic}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* System Design */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <BookOpen className="h-4 w-4 text-purple-400" />
                        <span className="text-sm font-medium">System Design</span>
                      </div>
                      <ul className="space-y-1.5">
                        {week.systemDesignTopics?.map((topic, i) => (
                          <li key={topic} className="text-sm text-muted flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-purple-400 shrink-0" />
                            {topic}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Project */}
                    {week.practicalProject && (
                      <div className="rounded-lg bg-accent/10 border border-accent/20 p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <Rocket className="h-4 w-4 text-accent" />
                          <span className="text-sm font-medium">Project</span>
                        </div>
                        <p className="text-sm text-muted">{week.practicalProject}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
