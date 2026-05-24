/** Structure for a single week in the 4-week roadmap */
export interface RoadmapWeek {
  dsaTopics: string[];
  systemDesignTopics: string[];
  practicalProject: string;
  estimatedDailyHours: number;
}

/** Expected AI output shape - enforced via prompt */
export interface RoadmapContent {
  week1: RoadmapWeek;
  week2: RoadmapWeek;
  week3: RoadmapWeek;
  week4: RoadmapWeek;
}

/** Type guard to validate parsed AI response */
export function isRoadmapContent(obj: unknown): obj is RoadmapContent {
  if (!obj || typeof obj !== 'object') return false;
  const o = obj as Record<string, unknown>;
  const weeks = ['week1', 'week2', 'week3', 'week4'];
  for (const w of weeks) {
    const week = o[w];
    if (!week || typeof week !== 'object') return false;
    const wk = week as Record<string, unknown>;
    if (!Array.isArray(wk.dsaTopics)) return false;
    if (!Array.isArray(wk.systemDesignTopics)) return false;
    if (typeof wk.practicalProject !== 'string') return false;
    if (typeof wk.estimatedDailyHours !== 'number') return false;
  }
  return true;
}
