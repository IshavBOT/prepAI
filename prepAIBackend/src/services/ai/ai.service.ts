import { generateContent } from './providers/gemini.provider';
import { isRoadmapContent, RoadmapContent } from '../../modules/roadmap/roadmap.types';
import {
  GenerateInterviewQuestionsOutput,
  GeneratedQuestion,
  QuestionType,
  Difficulty,
  EvaluateAnswerOutput,
  ScoreBreakdown
} from '../../modules/interview/interview.types';

export interface GenerateRoadmapInput {
  resumeSkills: string[];
  missingSkills: string[];
  matchPercentage: number;
  jdRawText: string;
}

function buildPrompt(data: GenerateRoadmapInput): string {
  const { resumeSkills, missingSkills, matchPercentage, jdRawText } = data;
  return `You are an expert technical interview coach. Generate a personalized 4-week learning roadmap for a candidate targeting this job.

## Resume skills (current)
${resumeSkills.length ? resumeSkills.join(', ') : 'None listed'}

## Missing skills (from skill gap analysis)
${missingSkills.length ? missingSkills.join(', ') : 'None'}

## Match percentage with target role
${matchPercentage}%

## Target job description (excerpt)
${jdRawText.slice(0, 2000)}

---

Create a 4-week plan. Focus on:
- DSA topics: algorithms and data structures to strengthen
- System Design topics: distributed systems, scalability, design patterns
- Practical project: a hands-on project suggestion
- Estimated daily hours: realistic study time (number)

Respond ONLY with valid JSON in this exact shape, no markdown or extra text:
{
  "week1": { "dsaTopics": [], "systemDesignTopics": [], "practicalProject": "", "estimatedDailyHours": 0 },
  "week2": { "dsaTopics": [], "systemDesignTopics": [], "practicalProject": "", "estimatedDailyHours": 0 },
  "week3": { "dsaTopics": [], "systemDesignTopics": [], "practicalProject": "", "estimatedDailyHours": 0 },
  "week4": { "dsaTopics": [], "systemDesignTopics": [], "practicalProject": "", "estimatedDailyHours": 0 }
}`;
}

function parseJsonResponse(text: string): RoadmapContent {
  let raw = text.trim();
  const codeBlockMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    raw = codeBlockMatch[1].trim();
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('AI response was not valid JSON');
  }
  if (!isRoadmapContent(parsed)) {
    throw new Error('AI response does not match expected roadmap structure');
  }
  return parsed;
}

/**
 * Generates a personalized 4-week learning roadmap using the configured AI provider.
 */
export async function generateRoadmap(data: GenerateRoadmapInput): Promise<RoadmapContent> {
  const prompt = buildPrompt(data);
  const rawResponse = await generateContent(prompt);
  return parseJsonResponse(rawResponse);
}

// --- Interview Questions ---

export interface GenerateInterviewQuestionsInput {
  interviewType: 'DSA' | 'SYSTEM_DESIGN' | 'MIXED';
  resumeSkills: string[];
  missingSkills: string[];
  jdRawText: string;
  /** Preferred difficulty based on user's past performance (adaptive). */
  preferredDifficulty?: 'Easy' | 'Medium' | 'Hard';
  /** Top weak concepts to emphasize in this interview (adaptive). */
  weakTopicEmphasis?: string[];
}

function buildInterviewPrompt(data: GenerateInterviewQuestionsInput): string {
  const { interviewType, resumeSkills, missingSkills, jdRawText, preferredDifficulty, weakTopicEmphasis } = data;
  const typeInstruction =
    interviewType === 'DSA'
      ? 'Generate only DSA (Data Structures & Algorithms) questions.'
      : interviewType === 'SYSTEM_DESIGN'
        ? 'Generate only System Design questions.'
        : 'Generate a mix of DSA, System Design, and Behavioral questions.';

  const difficultySection =
    preferredDifficulty && ['Easy', 'Medium', 'Hard'].includes(preferredDifficulty)
      ? `\n## Difficulty preference (based on candidate's past performance)\nPrefer ${preferredDifficulty} difficulty for most questions.\n`
      : '';

  const weakTopicSection =
    Array.isArray(weakTopicEmphasis) && weakTopicEmphasis.length > 0
      ? `\n## Weak areas to focus on\nFocus more on these weak areas: ${weakTopicEmphasis.join(', ')}\n`
      : '';

  return `You are an expert technical interview coach. Generate 5 personalized interview questions for a candidate.

## Candidate's current skills (from resume)
${resumeSkills.length ? resumeSkills.join(', ') : 'None listed'}

## Missing skills (from skill gap analysis - focus questions here)
${missingSkills.length ? missingSkills.join(', ') : 'None'}

## Target job description (excerpt)
${jdRawText.slice(0, 2000)}
${difficultySection}${weakTopicSection}
## Instructions
${typeInstruction}
- Questions must be personalized to the candidate's profile and the target role.
- Include difficulty: Easy, Medium, or Hard.
- Include expected concepts (array of strings) for each question.
- For DSA questions, include a LeetCode URL when a relevant problem exists (e.g. https://leetcode.com/problems/...). Omit leetcodeUrl or set to null if not applicable.
- For System Design and Behavioral questions, omit leetcodeUrl or set to null.

## CRITICAL: Output Format
Return ONLY raw JSON. NO markdown. NO backticks. NO code blocks. NO explanations. NO additional text before or after.
Every question MUST have these exact fields:
- type (string): "DSA" | "SYSTEM_DESIGN" | "BEHAVIORAL"
- difficulty (string): "Easy" | "Medium" | "Hard"
- question (string): the question text
- concepts (array of strings): e.g. ["Binary Search", "Arrays"]
- leetcodeUrl (string or null): URL or null

Output this exact structure, nothing else:
{
  "questions": [
    {
      "type": "DSA",
      "difficulty": "Medium",
      "question": "Describe the problem...",
      "leetcodeUrl": "https://leetcode.com/problems/example/",
      "concepts": ["Binary Search", "Arrays"]
    }
  ]
}`;
}

const MALFORMED_ERROR = 'AI response contains invalid question structure';

/** Strips markdown, backticks, and leading non-JSON text from Gemini response. */
function sanitizeForJsonParse(text: string): string {
  let raw = text.trim();
  // Strip ```json and ``` code blocks
  const codeBlockMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    raw = codeBlockMatch[1].trim();
  } else {
    raw = raw.replace(/^```json\s*/i, '').replace(/\s*```\s*$/g, '').trim();
  }
  // Remove leading non-JSON text: start parsing at first '{'
  const firstBrace = raw.indexOf('{');
  if (firstBrace > 0) {
    raw = raw.slice(firstBrace);
  }
  return raw.trim();
}

/** Ensures concepts is always string[], handling string or malformed input. */
function normalizeConcepts(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.filter((c): c is string => typeof c === 'string');
  }
  if (typeof val === 'string') {
    return val.trim() ? [val.trim()] : [];
  }
  return [];
}

/** Normalizes a single question object to GeneratedQuestion shape. */
function normalizeQuestion(raw: unknown): GeneratedQuestion | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const validTypes = ['DSA', 'SYSTEM_DESIGN', 'BEHAVIORAL'];
  const validDifficulty = ['Easy', 'Medium', 'Hard'];

  const type: QuestionType = validTypes.includes(o.type as string) ? (o.type as QuestionType) : 'DSA';
  const difficulty: Difficulty = validDifficulty.includes(o.difficulty as string) ? (o.difficulty as Difficulty) : 'Medium';
  const question = typeof o.question === 'string' ? o.question.trim() : '';
  if (!question) return null;

  const leetcodeUrl =
    o.leetcodeUrl != null && typeof o.leetcodeUrl === 'string' && o.leetcodeUrl.trim()
      ? o.leetcodeUrl.trim()
      : null;

  const concepts = normalizeConcepts(o.concepts);

  return { type, difficulty, question, leetcodeUrl, concepts };
}

function parseInterviewQuestionsResponse(text: string): GenerateInterviewQuestionsOutput {
  const raw = sanitizeForJsonParse(text);

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(MALFORMED_ERROR);
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error(MALFORMED_ERROR);
  }

  const obj = parsed as Record<string, unknown>;
  let questions = obj.questions;

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error(MALFORMED_ERROR);
  }

  const normalized: GeneratedQuestion[] = [];
  for (const q of questions) {
    const n = normalizeQuestion(q);
    if (n) normalized.push(n);
  }

  if (normalized.length === 0) {
    throw new Error(MALFORMED_ERROR);
  }

  return { questions: normalized };
}

/**
 * Generates personalized interview questions using the configured AI provider.
 */
export async function generateInterviewQuestions(
  data: GenerateInterviewQuestionsInput
): Promise<GenerateInterviewQuestionsOutput> {
  const prompt = buildInterviewPrompt(data);
  const rawResponse = await generateContent(prompt);

  if (process.env.NODE_ENV === 'development' && rawResponse) {
    // Dev-only: log first 500 chars for debugging (no API keys, minimal)
    const preview = rawResponse.length > 500 ? rawResponse.slice(0, 500) + '...' : rawResponse;
    console.log('[AI] Interview response preview:', preview);
  }

  return parseInterviewQuestionsResponse(rawResponse);
}

// --- Answer Evaluation ---

export interface EvaluateAnswerInput {
  question: string;
  questionType: string;
  answer: string;
}

const RUBRIC_BREAKDOWN = {
  problemUnderstanding: [0, 2],
  approachClarity: [0, 2],
  algorithmCorrectness: [0, 3],
  optimization: [0, 2],
  communication: [0, 1]
} as const;

function buildEvaluationPrompt(data: EvaluateAnswerInput): string {
  const { question, questionType, answer } = data;
  return `You are an expert technical interviewer. Evaluate the candidate's answer using this STRICT rubric.

## Question (${questionType})
${question}

## Candidate's Answer
${answer}

## Evaluation Rubric (MUST use exact scores 0 to max for each)
- problemUnderstanding (0–2): Did they demonstrate understanding of the problem?
- approachClarity (0–2): Was their approach clear and well-structured?
- algorithmCorrectness (0–3): Was the algorithm/solution correct?
- optimization (0–2): Did they consider time/space complexity or optimizations?
- communication (0–1): Was the explanation clear and concise?

Total possible score: 10 (sum of all rubric parts)

Return ONLY raw JSON.
- Do NOT include markdown
- Do NOT include backticks
- Do NOT include explanations
- Do NOT prefix text
- Ensure valid JSON format
- No trailing commas
- No comments
- No text before or after the JSON object
If unable to comply, return an empty JSON object.
Output this exact structure, nothing else:

{"scoreBreakdown":{"problemUnderstanding":0,"approachClarity":0,"algorithmCorrectness":0,"optimization":0,"communication":0},"totalScore":0,"strengths":[],"weaknesses":[],"missingConcepts":[],"idealAnswer":"","followUpQuestion":""}`;
}

/** Clamps a number to [min, max] and ensures integer. */
function clampScore(val: unknown, min: number, max: number): number {
  const n = typeof val === 'number' && !Number.isNaN(val) ? Math.round(val) : 0;
  return Math.max(min, Math.min(max, n));
}

/** Ensures array of strings. */
function normalizeStringArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.filter((c): c is string => typeof c === 'string').map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof val === 'string' && val.trim()) return [val.trim()];
  return [];
}

/** Ensures string. */
function normalizeString(val: unknown): string {
  if (typeof val === 'string') return val.trim();
  if (val != null) return String(val).trim();
  return '';
}

const EVALUATION_MALFORMED_ERROR = 'AI returned malformed evaluation structure';

/** Strips markdown wrappers and extracts the first JSON object by braces. */
function extractJsonObject(text: string): string {
  const cleaned = text
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');

  if (start === -1 || end === -1 || end < start) {
    throw new Error(EVALUATION_MALFORMED_ERROR);
  }

  return cleaned.slice(start, end + 1).trim();
}

function parseEvaluateAnswerResponse(text: string): EvaluateAnswerOutput {
  let jsonString: string;
  try {
    jsonString = extractJsonObject(text);
  } catch {
    // Log raw model output for operational debugging.
    console.error('[AI] Evaluation response extraction failed. Raw response:', text);
    throw new Error(EVALUATION_MALFORMED_ERROR);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    // Log raw model output for operational debugging.
    console.error('[AI] Evaluation response parse failed. Raw response:', text);
    throw new Error(EVALUATION_MALFORMED_ERROR);
  }

  const obj =
    parsed && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : ({} as Record<string, unknown>);
  const sb = obj.scoreBreakdown;
  const scoreObj = sb && typeof sb === 'object' ? (sb as Record<string, unknown>) : {};
  const scoreBreakdown: ScoreBreakdown = {
    problemUnderstanding: clampScore(
      scoreObj.problemUnderstanding,
      RUBRIC_BREAKDOWN.problemUnderstanding[0],
      RUBRIC_BREAKDOWN.problemUnderstanding[1]
    ),
    approachClarity: clampScore(
      scoreObj.approachClarity,
      RUBRIC_BREAKDOWN.approachClarity[0],
      RUBRIC_BREAKDOWN.approachClarity[1]
    ),
    algorithmCorrectness: clampScore(
      scoreObj.algorithmCorrectness,
      RUBRIC_BREAKDOWN.algorithmCorrectness[0],
      RUBRIC_BREAKDOWN.algorithmCorrectness[1]
    ),
    optimization: clampScore(
      scoreObj.optimization,
      RUBRIC_BREAKDOWN.optimization[0],
      RUBRIC_BREAKDOWN.optimization[1]
    ),
    communication: clampScore(
      scoreObj.communication,
      RUBRIC_BREAKDOWN.communication[0],
      RUBRIC_BREAKDOWN.communication[1]
    )
  };

  // Recalculate totalScore server-side - do NOT trust AI totalScore
  const totalScore = Math.min(
    10,
    Math.max(
      0,
      scoreBreakdown.problemUnderstanding +
        scoreBreakdown.approachClarity +
        scoreBreakdown.algorithmCorrectness +
        scoreBreakdown.optimization +
        scoreBreakdown.communication
    )
  );

  return {
    scoreBreakdown,
    totalScore,
    strengths: normalizeStringArray(obj.strengths),
    weaknesses: normalizeStringArray(obj.weaknesses),
    missingConcepts: normalizeStringArray(obj.missingConcepts),
    idealAnswer: normalizeString(obj.idealAnswer),
    followUpQuestion: normalizeString(obj.followUpQuestion)
  };
}

/**
 * Evaluates an interview answer using the configured AI provider.
 * Returns structured feedback with server-side recalculated score.
 */
export async function evaluateAnswer(data: EvaluateAnswerInput): Promise<EvaluateAnswerOutput> {
  const prompt = buildEvaluationPrompt(data);
  let rawResponse = '';
  try {
    rawResponse = await generateContent(prompt);
    console.error('Gemini raw response:', rawResponse);
    return parseEvaluateAnswerResponse(rawResponse);
  } catch (err) {
    if (err instanceof Error && err.message === EVALUATION_MALFORMED_ERROR) {
      console.error('JSON parsing failed:', rawResponse);
      throw err;
    }
    // Avoid leaking provider-specific/internal errors from this abstraction.
    throw new Error('AI evaluation failed');
  }
}
