import { PDFParse } from 'pdf-parse';
import { prisma } from '../../config/prisma';
import {
  CreateResumeInput,
  ParsedResume,
  UpdateResumeInput
} from './resume.types';

export const createResume = async (
  userId: string,
  input: CreateResumeInput
) => {
  const resume = await prisma.resume.create({
    data: {
      userId,
      title: input.title,
      content: input.content,
      isPrimary: input.isPrimary ?? false
    }
  });

  return resume;
};

export const listResumes = async (userId: string) => {
  return prisma.resume.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });
};

export const updateResume = async (
  userId: string,
  resumeId: string,
  input: UpdateResumeInput
) => {
  const existing = await prisma.resume.findFirst({
    where: { id: resumeId, userId }
  });

  if (!existing) {
    throw { status: 404, message: 'Resume not found' };
  }

  const updated = await prisma.resume.update({
    where: { id: resumeId },
    data: input
  });

  return updated;
};

export const deleteResume = async (userId: string, resumeId: string) => {
  const existing = await prisma.resume.findFirst({
    where: { id: resumeId, userId }
  });

  if (!existing) {
    throw { status: 404, message: 'Resume not found' };
  }

  await prisma.resume.delete({
    where: { id: resumeId }
  });
};

/** Extract raw text from PDF buffer */
const extractTextFromPdf = async (buffer: Buffer): Promise<string> => {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return result.text;
  } finally {
    await parser.destroy();
  }
};

/**
 * Basic keyword-based resume parser. Extensible for future AI/NLP integration.
 * Looks for section headers and extracts content below them.
 */
const parseResumeText = (rawText: string): ParsedResume => {
  const text = rawText.toLowerCase();
  const lines = rawText.split(/\r?\n/);

  const skills: string[] = [];
  let education: string[] = [];
  let experience: string[] = [];

  // Common skill keywords (basic list, extensible)
  const skillKeywords = [
    'javascript',
    'typescript',
    'react',
    'node',
    'node.js',
    'python',
    'java',
    'sql',
    'postgresql',
    'mongodb',
    'aws',
    'docker',
    'kubernetes',
    'git',
    'express',
    'prisma',
    'rest',
    'api'
  ];

  for (const kw of skillKeywords) {
    if (text.includes(kw) && !skills.includes(kw)) {
      skills.push(kw);
    }
  }

  // Section-based extraction (look for common headers)
  const sections: Record<string, string[]> = {};
  let currentSection = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const lower = trimmed.toLowerCase();
    if (
      lower.includes('education') ||
      lower === 'academic' ||
      lower === 'qualifications'
    ) {
      currentSection = 'education';
      continue;
    }
    if (
      lower.includes('experience') ||
      lower.includes('work history') ||
      lower === 'employment' ||
      lower.includes('professional experience')
    ) {
      currentSection = 'experience';
      continue;
    }
    if (
      lower.includes('skills') ||
      lower.includes('technical skills') ||
      lower.includes('technologies')
    ) {
      currentSection = 'skills';
      continue;
    }

    if (currentSection && trimmed.length > 3) {
      if (!sections[currentSection]) sections[currentSection] = [];
      sections[currentSection].push(trimmed);
    }
  }

  education = sections.education ?? [];
  experience = sections.experience ?? [];

  return {
    skills,
    education: education.length === 1 ? education[0] : education,
    experience: experience.length === 1 ? experience[0] : experience
  };
};

export const uploadAndParseResume = async (
  userId: string,
  buffer: Buffer,
  filename: string
) => {
  const rawText = await extractTextFromPdf(buffer);
  if (!rawText.trim()) {
    throw { status: 400, message: 'Could not extract text from PDF' };
  }

  const parsed = parseResumeText(rawText);
  const title = filename.replace(/\.pdf$/i, '') || 'Resume';

  const resume = await prisma.resume.create({
    data: {
      userId,
      title,
      content: rawText,
      rawText,
      parsed: parsed as object,
      isPrimary: false
    }
  });

  return resume;
};

