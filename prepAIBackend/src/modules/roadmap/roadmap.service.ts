import { generateRoadmap as aiGenerateRoadmap } from '../../services/ai/ai.service';
import { prisma } from '../../config/prisma';
import { RoadmapContent } from './roadmap.types';

/**
 * Generates a personalized 4-week learning roadmap.
 * Requires resume and job description (with skill gap) to exist.
 */
export async function generateRoadmap(userId: string): Promise<RoadmapContent> {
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
    matchPercentage?: number;
  } | null;
  const missingSkills: string[] = Array.isArray(skillGap?.missingSkills)
    ? skillGap.missingSkills
    : [];
  const matchPercentage =
    typeof skillGap?.matchPercentage === 'number' ? skillGap.matchPercentage : 0;

  try {
    const roadmap = await aiGenerateRoadmap({
      resumeSkills,
      missingSkills,
      matchPercentage,
      jdRawText: latestJd.rawText
    });

    await prisma.roadmap.create({
      data: {
        userId,
        content: roadmap as unknown as object
      }
    });

    return roadmap;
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
      if (/valid JSON|expected roadmap structure/i.test(err.message)) {
        throw { status: 502, message: `AI generation failed: ${err.message}` };
      }
    }
    throw err;
  }
}

export async function getLatestRoadmap(userId: string): Promise<RoadmapContent | null> {
  const latestRoadmap = await prisma.roadmap.findFirst({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });

  if (!latestRoadmap) {
    return null;
  }

  return latestRoadmap.content as unknown as RoadmapContent;
}
