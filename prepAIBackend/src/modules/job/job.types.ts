export interface AnalyzeJobInput {
  jdText: string;
}

/** Extracted skills from job description (stored in JobDescription.parsed) */
export interface ParsedJobDescription {
  skills: string[];
}

/** Skill gap comparison result (stored in JobDescription.skillGap) */
export interface SkillGapResult {
  matchedSkills: string[];
  missingSkills: string[];
  matchPercentage: number;
}

export interface AnalyzeJobResponse {
  matchedSkills: string[];
  missingSkills: string[];
  matchPercentage: number;
}
