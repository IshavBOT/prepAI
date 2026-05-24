import { Prisma } from '@prisma/client';
import {
  generateInterviewQuestions as aiGenerateInterviewQuestions,
  evaluateAnswer as aiEvaluateAnswer
} from '../../services/ai/ai.service';
import { getOverview } from '../analytics/analytics.service';
import { prisma } from '../../config/prisma';
import {
  InterviewType,
  StartInterviewInput,
  GeneratedQuestion,
  SubmitAnswerInput,
  EvaluateAnswerOutput
} from './interview.types';

export interface StartInterviewResult {
  interviewId: string;
  questions: Array<{
    id: string;
    type: string;
    difficulty: string;
    question: string;
    leetcodeUrl: string | null;
    concepts: unknown;
  }>;
}

/**
 * Starts an interview session: fetches context, generates questions via AI, persists and returns.
 */
export async function startInterview(
  userId: string,
  input: StartInterviewInput
): Promise<StartInterviewResult> {
  const { type } = input;

  const validTypes: InterviewType[] = ['DSA', 'SYSTEM_DESIGN', 'MIXED'];
  if (!validTypes.includes(type)) {
    throw { status: 400, message: 'type must be DSA, SYSTEM_DESIGN, or MIXED' };
  }

  const [latestResume, latestJd] = await Promise.all([
    prisma.resume.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.jobDescription.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    })
  ]);

  if (!latestResume) {
    throw { status: 400, message: 'No resume found. Please upload a resume first.' };
  }
  if (!latestJd) {
    throw { status: 400, message: 'No job description found. Please analyze a job first.' };
  }

  const parsedResume = latestResume.parsed as { skills?: string[] } | null;
  const resumeSkills: string[] = Array.isArray(parsedResume?.skills)
    ? parsedResume.skills
    : [];

  const skillGap = latestJd.skillGap as {
    matchedSkills?: string[];
    missingSkills?: string[];
  } | null;
  const missingSkills: string[] = Array.isArray(skillGap?.missingSkills)
    ? skillGap.missingSkills
    : [];

  // --- Adaptive Difficulty Engine: fetch analytics and compute rules ---
  let preferredDifficulty: 'Easy' | 'Medium' | 'Hard' | undefined;
  let weakTopicEmphasis: string[] = [];

  try {
    const analytics = await getOverview(userId);
    const hasHistory = (analytics?.totalQuestionsAnswered ?? 0) > 0;

    if (!hasHistory) {
      preferredDifficulty = 'Medium';
      weakTopicEmphasis = [];
    } else {
      const avg = typeof analytics.averageScore === 'number' && Number.isFinite(analytics.averageScore)
        ? analytics.averageScore
        : 0;

      if (avg >= 8) {
        preferredDifficulty = 'Hard';
      } else if (avg >= 6) {
        preferredDifficulty = 'Medium';
      } else {
        preferredDifficulty = 'Easy';
      }

      const weakAreas = Array.isArray(analytics?.weakAreas) ? analytics.weakAreas : [];
      weakTopicEmphasis = weakAreas.slice(0, 2).filter((c): c is string => typeof c === 'string' && c.trim().length > 0);
    }
  } catch {
    preferredDifficulty = 'Medium';
    weakTopicEmphasis = [];
  }

  let generated: { questions: GeneratedQuestion[] };
  try {
    generated = await aiGenerateInterviewQuestions({
      interviewType: type,
      resumeSkills,
      missingSkills,
      jdRawText: latestJd.rawText,
      preferredDifficulty,
      weakTopicEmphasis: weakTopicEmphasis.length > 0 ? weakTopicEmphasis : undefined
    });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message.includes('GEMINI_API_KEY')) {
        throw { status: 503, message: err.message };
      }
      if (/rate limit|timed out/i.test(err.message)) {
        throw {
          status: err.message.includes('timed out') ? 504 : 429,
          message: err.message
        };
      }
      if (/valid JSON|expected structure|invalid question/i.test(err.message)) {
        throw { status: 502, message: `AI generation failed: ${err.message}` };
      }
    }
    throw err;
  }

  const interview = await prisma.interview.create({
    data: {
      userId,
      type
    }
  });

  const questionsToCreate = generated.questions.map((q) => ({
    interviewId: interview.id,
    type: q.type,
    difficulty: q.difficulty,
    question: q.question,
    leetcodeUrl: q.leetcodeUrl && q.leetcodeUrl.trim() ? q.leetcodeUrl.trim() : null,
    concepts: q.concepts as object
  }));

  const createdQuestions = await prisma.interviewQuestion.createManyAndReturn({
    data: questionsToCreate
  });

  return {
    interviewId: interview.id,
    questions: createdQuestions.map((q) => ({
      id: q.id,
      type: q.type,
      difficulty: q.difficulty,
      question: q.question,
      leetcodeUrl: q.leetcodeUrl,
      concepts: q.concepts
    }))
  };
}

export interface SubmitAnswerResult {
  score: number;
  scoreBreakdown: EvaluateAnswerOutput['scoreBreakdown'];
  strengths: string[];
  weaknesses: string[];
  missingConcepts: string[];
  idealAnswer: string;
  followUpQuestion: string;
}

/**
 * Submits an answer for evaluation: validates, calls AI, stores, returns feedback.
 */
export async function submitAnswer(
  userId: string,
  interviewId: string,
  input: SubmitAnswerInput
): Promise<SubmitAnswerResult> {
  const { questionId, answer } = input;

  const trimmedAnswer = typeof answer === 'string' ? answer.trim() : '';
  if (!trimmedAnswer) {
    throw { status: 400, message: 'Answer cannot be empty' };
  }

  const interview = await prisma.interview.findFirst({
    where: { id: interviewId, userId },
    include: {
      questions: true
    }
  });

  if (!interview) {
    throw { status: 400, message: 'Interview not found or access denied' };
  }

  const question = interview.questions.find((q) => q.id === questionId);
  if (!question) {
    throw { status: 400, message: 'Question does not belong to this interview' };
  }

  let evaluation: EvaluateAnswerOutput;
  try {
    evaluation = await aiEvaluateAnswer({
      question: question.question,
      questionType: question.type,
      answer: trimmedAnswer
    });
  } catch {
    throw {
      status: 500,
      message: 'Unable to evaluate answer right now. Please try again.'
    };
  }

  const feedbackJson = {
    scoreBreakdown: evaluation.scoreBreakdown,
    totalScore: evaluation.totalScore,
    strengths: evaluation.strengths,
    weaknesses: evaluation.weaknesses,
    missingConcepts: evaluation.missingConcepts,
    idealAnswer: evaluation.idealAnswer,
    followUpQuestion: evaluation.followUpQuestion
  };

  await prisma.interviewAnswer.create({
    data: {
      questionId: question.id,
      answer: trimmedAnswer,
      score: evaluation.totalScore,
      feedback: feedbackJson as unknown as Prisma.InputJsonValue
    }
  });

  return {
    score: evaluation.totalScore,
    scoreBreakdown: evaluation.scoreBreakdown,
    strengths: evaluation.strengths,
    weaknesses: evaluation.weaknesses,
    missingConcepts: evaluation.missingConcepts,
    idealAnswer: evaluation.idealAnswer,
    followUpQuestion: evaluation.followUpQuestion
  };
}
