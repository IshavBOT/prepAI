import { prisma } from '../../config/prisma';
import { AnalyticsOverviewResponse } from './analytics.types';

const WEAK_SCORE_THRESHOLD = 6;
const TOP_WEAK_AREAS_COUNT = 3;
const DECIMAL_PLACES = 2;

function round(value: number): number {
  if (!Number.isFinite(value) || Number.isNaN(value)) return 0;
  return Math.round(value * Math.pow(10, DECIMAL_PLACES)) / Math.pow(10, DECIMAL_PLACES);
}

function parseConcepts(concepts: unknown): string[] {
  if (!Array.isArray(concepts)) return [];
  return concepts.filter((c): c is string => typeof c === 'string' && c.trim().length > 0);
}

function toDateKey(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes performance analytics for the authenticated user from stored interview data.
 */
export async function getOverview(userId: string): Promise<AnalyticsOverviewResponse> {
  const answers = await prisma.interviewAnswer.findMany({
    where: {
      question: {
        interview: {
          userId: userId
        }
      }
    },
    include: {
      question: true
    }
  });

  const allAnswers: Array<{
    score: number;
    concepts: string[];
    difficulty: string;
    createdAt: Date;
    interviewId: string;
  }> = [];

  for (const ans of answers) {
    const concepts = parseConcepts(ans.question.concepts);
    allAnswers.push({
      score: typeof ans.score === 'number' && Number.isFinite(ans.score) ? ans.score : 0,
      concepts,
      difficulty: typeof ans.question.difficulty === 'string' ? ans.question.difficulty : 'Medium',
      createdAt: ans.createdAt,
      interviewId: ans.question.interviewId
    });
  }

  const totalQuestionsAnswered = allAnswers.length;
  const totalInterviews = new Set(allAnswers.map((a) => a.interviewId)).size;

  let averageScore = 0;
  if (totalQuestionsAnswered > 0) {
    const sum = allAnswers.reduce((acc, a) => acc + a.score, 0);
    averageScore = round(sum / totalQuestionsAnswered);
  }

  const conceptScores: Record<string, { sum: number; count: number }> = {};
  for (const ans of allAnswers) {
    for (const concept of ans.concepts) {
      const c = concept.trim();
      if (!c) continue;
      if (!conceptScores[c]) conceptScores[c] = { sum: 0, count: 0 };
      conceptScores[c].sum += ans.score;
      conceptScores[c].count += 1;
    }
  }

  const topicPerformance: Record<string, number> = {};
  for (const [concept, data] of Object.entries(conceptScores)) {
    if (data.count > 0) {
      topicPerformance[concept] = round(data.sum / data.count);
    }
  }

  const weakAreas = Object.entries(topicPerformance)
    .filter(([, avg]) => avg < WEAK_SCORE_THRESHOLD)
    .sort(([, a], [, b]) => a - b)
    .slice(0, TOP_WEAK_AREAS_COUNT)
    .map(([concept]) => concept);

  const difficultyGroups: Record<string, { sum: number; count: number }> = {};
  for (const ans of allAnswers) {
    const d = ans.difficulty || 'Medium';
    if (!difficultyGroups[d]) difficultyGroups[d] = { sum: 0, count: 0 };
    difficultyGroups[d].sum += ans.score;
    difficultyGroups[d].count += 1;
  }

  const difficultyStats: Record<string, number> = {};
  for (const [diff, data] of Object.entries(difficultyGroups)) {
    if (data.count > 0) {
      difficultyStats[diff] = round(data.sum / data.count);
    }
  }

  const dateGroups: Record<string, { sum: number; count: number }> = {};
  for (const ans of allAnswers) {
    const key = toDateKey(ans.createdAt);
    if (!dateGroups[key]) dateGroups[key] = { sum: 0, count: 0 };
    dateGroups[key].sum += ans.score;
    dateGroups[key].count += 1;
  }

  const recentTrend = Object.entries(dateGroups)
    .map(([date, data]) => ({
      date,
      averageScore: data.count > 0 ? round(data.sum / data.count) : 0
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    averageScore: round(averageScore),
    totalInterviews,
    totalQuestionsAnswered,
    topicPerformance,
    weakAreas,
    difficultyStats,
    recentTrend
  };
}
