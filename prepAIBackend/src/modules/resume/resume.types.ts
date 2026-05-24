export interface CreateResumeInput {
  title: string;
  content: string;
  isPrimary?: boolean;
}

export interface UpdateResumeInput {
  title?: string;
  content?: string;
  isPrimary?: boolean;
}

// Parsed resume structure (stored in Resume.parsed)
export interface ParsedResume {
  skills: string[];
  education: string | string[];
  experience: string | string[];
}

