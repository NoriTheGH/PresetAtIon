export enum Scenario {
  CONTENT_REVIEW = 'CONTENT_REVIEW',
  PRESENTATION = 'PRESENTATION',
  SLIDE_REVIEW = 'SLIDE_REVIEW',
}

export enum ActionCode {
  TAKE_A_BREAK = 'TAKE_A_BREAK',
  KEEP_GOING = 'KEEP_GOING',
  IMPROVE_CONFIDENCE = 'IMPROVE_CONFIDENCE',
  GREAT_JOB = 'GREAT_JOB',
  REVIEW_CONTENT = 'REVIEW_CONTENT',
  IMPROVE_DESIGN = 'IMPROVE_DESIGN', // New: Design suggestion
  SIMPLIFY_LAYOUT = 'SIMPLIFY_LAYOUT', // New: Too cluttered
  FIX_COLORS = 'FIX_COLORS', // New: Bad contrast
  UNKNOWN = 'UNKNOWN'
}

export interface AnalysisResponse {
  scenario: Scenario;
  mood: string;
  analysis: string;
  actionCode: ActionCode;
  suggestions: string[];
}

export interface AnalysisState {
  isLoading: boolean;
  result: AnalysisResponse | null;
  error: string | null;
}

export interface VideoState {
  isGenerating: boolean;
  videoUri: string | null;
  error: string | null;
}

// Authentication Types
export interface User {
  username: string;
  email: string;
  password: string; // In a real app, this should be hashed
  hasFaceId: boolean;
  securityKey?: string;
  avatarUrl?: string; // New: Base64 string of the avatar
  isAdmin?: boolean; // New: Check if user is admin
  isLocked?: boolean; // New: Check if account is banned
}

export type AppView = 'LOGIN' | 'REGISTER' | 'DASHBOARD' | 'USER_PROFILE' | 'ADMIN_DASHBOARD';