import { prisma } from '../../config/prisma';
import {
  AnalyzeJobInput,
  ParsedJobDescription,
  SkillGapResult
} from './job.types';

/** Skill keywords for extraction. Extensible for future AI/NLP integration. */
const JOB_SKILL_KEYWORDS = [
  'javascript',
  'typescript',
  'react',
  'angular',
  'vue',
  'node',
  'node.js',
  'python',
  'java',
  'c#',
  'c++',
  'go',
  'rust',
  'sql',
  'postgresql',
  'mongodb',
  'redis',
  'mysql',
  'aws',
  'azure',
  'gcp',
  'docker',
  'kubernetes',
  'git',
  'express',
  'prisma',
  'graphql',
  'rest',
  'api',
  'agile',
  'scrum',
  'ci/cd',
  'jenkins',
  'terraform',
  'ansible'
];

/**
 * Extracts skills from job description text.
 * Deterministic keyword-based. Extensible for future AI upgrade.
 */
export const parseJobDescription = (rawText: string): ParsedJobDescription => {
  const text = rawText.toLowerCase();
  const skills: string[] = [];

  for (const kw of JOB_SKILL_KEYWORDS) {
    if (text.includes(kw) && !skills.includes(kw)) {
      skills.push(kw);
    }
  }

  return { skills };
};

/**
 * Compares JD skills with resume skills. Deterministic, case-insensitive.
 */
export const computeSkillGap = (
  jdSkills: string[],
  resumeSkills: string[]
): SkillGapResult => {
  const resumeLower = resumeSkills.map((s) => s.toLowerCase().trim());
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const skill of jdSkills) {
    const skillLower = skill.toLowerCase().trim();
    const matched = resumeLower.some((r) => r.includes(skillLower) || skillLower.includes(r));
    if (matched) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  const matchPercentage =
    jdSkills.length > 0
      ? Math.round((matchedSkills.length / jdSkills.length) * 100)
      : 0;

  return {
    matchedSkills,
    missingSkills,
    matchPercentage
  };
};

/**
 * Analyzes job description against user's latest resume.
 * Extracts JD skills, computes skill gap, stores and returns result.
 */
export const analyzeJob = async (
  userId: string,
  input: AnalyzeJobInput
) => {
  const { jdText } = input;

  if (!jdText || typeof jdText !== 'string' || !jdText.trim()) {
    throw { status: 400, message: 'jdText is required and must be non-empty' };
  }

  const latestResume = await prisma.resume.findFirst({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });

  if (!latestResume) {
    throw { status: 400, message: 'No resume uploaded. Please upload a resume first.' };
  }

  const parsedResume = latestResume.parsed as { skills?: string[] } | null;
  const resumeSkills: string[] = Array.isArray(parsedResume?.skills)
    ? parsedResume.skills
    : [];

  const parsed = parseJobDescription(jdText);
  const skillGap = computeSkillGap(parsed.skills, resumeSkills);

  await prisma.jobDescription.create({
    data: {
      userId,
      rawText: jdText.trim(),
      parsed: parsed as object,
      skillGap: skillGap as object
    }
  });

  return {
    matchedSkills: skillGap.matchedSkills,
    missingSkills: skillGap.missingSkills,
    matchPercentage: skillGap.matchPercentage
  };
};
