/**
 * Analytics overview response for performance dashboard.
 */
export interface AnalyticsOverviewResponse {
  averageScore: number;
  totalInterviews: number;
  totalQuestionsAnswered: number;
  topicPerformance: Record<string, number>;
  weakAreas: string[];
  difficultyStats: Record<string, number>;
  recentTrend: Array<{ date: string; averageScore: number }>;
}
