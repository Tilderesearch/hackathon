// Core Data Models
export interface SnoovatarProfile {
  id: string;
  username: string;
  snoovatarUrl: string;
  eloRating: number;
  totalRatings: number;
  smashCount: number;
  passCount: number;
  dateJoined: string;
  isInitialProfile: boolean;
}

export interface GameSession {
  userId: string;
  playCount: number;
  ratedProfiles: string[];
  lastOnboardingPrompt: number;
  hasJoined: boolean;
  sessionStartTime: string;
}

export interface ELORating {
  userId: string;
  currentRating: number;
  ratingHistory: RatingChange[];
}

export interface RatingChange {
  timestamp: string;
  oldRating: number;
  newRating: number;
  opponentRating: number;
  result: 'smash' | 'pass';
}

// API Request/Response Types
export type GameInitResponse = {
  type: 'game-init';
  currentUser: string;
  userProfile?: SnoovatarProfile;
  hasJoined: boolean;
  playCount: number;
  postId: string;
};

export type RandomCardResponse = {
  type: 'random-card';
  profile: SnoovatarProfile;
  excludeIds: string[];
};

export type RateRequest = {
  targetUserId: string;
  rating: 'smash' | 'pass';
};

export type RateResponse = {
  type: 'rate';
  success: boolean;
  newElo: number;
  playCount: number;
  shouldShowOnboarding: boolean;
};

export type JoinGameResponse = {
  type: 'join-game';
  success: boolean;
  userProfile: SnoovatarProfile;
};

export type LeaderboardResponse = {
  type: 'leaderboard';
  profiles: SnoovatarProfile[];
  total: number;
  currentUserRank: {
    rank: number;
    profile: SnoovatarProfile;
  } | null;
};

export type ErrorResponse = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
};

// Legacy types (keeping for compatibility)
export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};
