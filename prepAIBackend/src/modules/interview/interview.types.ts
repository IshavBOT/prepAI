export type InterviewType = 'DSA' | 'SYSTEM_DESIGN' | 'MIXED';
export type QuestionType = 'DSA' | 'SYSTEM_DESIGN' | 'BEHAVIORAL';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface StartInterviewInput {
  type: InterviewType;
}

export interface GeneratedQuestion {
  type: QuestionType;
  difficulty: Difficulty;
  question: string;
  leetcodeUrl?: string | null;
  concepts: string[];
}

export interface GenerateInterviewQuestionsOutput {
  questions: GeneratedQuestion[];
}

// --- Answer Evaluation ---

export interface SubmitAnswerInput {
  questionId: string;
  answer: string;
}

export interface ScoreBreakdown {
  problemUnderstanding: number;
  approachClarity: number;
  algorithmCorrectness: number;
  optimization: number;
  communication: number;
}

export interface EvaluateAnswerOutput {
  scoreBreakdown: ScoreBreakdown;
  totalScore: number;
  strengths: string[];
  weaknesses: string[];
  missingConcepts: string[];
  idealAnswer: string;
  followUpQuestion: string;
}
