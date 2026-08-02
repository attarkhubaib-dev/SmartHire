export interface User {
  id: string;
  googleId: string;
  email: string;
  name: string;
  avatarUrl: string;
  createdAt: string;
}

export interface RewrittenBullet {
  original: string;
  rewritten: string;
}

export interface Analysis {
  _id: string;
  userId: string;
  jobDescription: string;
  resumeFileName: string;
  matchScore: number;
  missingKeywords: string[];
  rewrittenBullets: RewrittenBullet[];
  interviewQuestions: string[];
  createdAt: string;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  isLoading: boolean;
}
