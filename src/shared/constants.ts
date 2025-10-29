// ELO Rating Constants
export const ELO_CONSTANTS = {
  K_FACTOR: 32,
  DEFAULT_RATING: 1200,
  MIN_RATING: 800,
  MAX_RATING: 2400,
} as const;

// User Onboarding Constants
export const ONBOARDING_CONSTANTS = {
  PROMPT_INTERVALS: [5, 10, 30, 60, 120],
  INITIAL_PROMPT_COUNT: 5,
} as const;

// Game Constants
export const GAME_CONSTANTS = {
  INITIAL_PROFILES_COUNT: 10,
  LEADERBOARD_SIZE: 50,
  SESSION_DURATION_HOURS: 24,
} as const;

// Default Snoovatar Profiles with Complete Asset Mapping
// Pattern: snoo-X → r/X (subreddit), snoo-X1 → u/X (user)
// Total: 45 unique Snoovatars representing real Reddit communities
export const DEFAULT_PROFILES = [
  // 🎯 Themed Subreddits (10)
  {
    id: 'snoo-1',
    username: 'wallstreetbets', // r/wallstreetbets
    snoovatarUrl: 'snoo-1.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-2',
    username: 'Music', // r/Music
    snoovatarUrl: 'snoo-2.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-3',
    username: 'fashion', // r/fashion
    snoovatarUrl: 'snoo-3.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-4',
    username: 'fashion', // r/fashion (variant)
    snoovatarUrl: 'snoo-4.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-5',
    username: 'halloween', // r/halloween
    snoovatarUrl: 'snoo-5.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-6',
    username: 'lgbt', // r/lgbt
    snoovatarUrl: 'snoo-6.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-7',
    username: 'avatar', // r/avatar
    snoovatarUrl: 'snoo-7.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-8',
    username: 'madagascar', // r/madagascar
    snoovatarUrl: 'snoo-8.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-9',
    username: 'Art', // r/Art
    snoovatarUrl: 'snoo-9.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-10',
    username: 'malefashionadvice', // r/malefashionadvice
    snoovatarUrl: 'snoo-10.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },

  // 🌍 Countries - Subreddit/User Pairs (24 total)
  {
    id: 'snoo-albania',
    username: 'albania', // r/albania
    snoovatarUrl: 'snoo-albania.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-albania1',
    username: 'albania', // u/albania
    snoovatarUrl: 'snoo-albania1.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-america',
    username: 'usa', // r/usa
    snoovatarUrl: 'snoo-america.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-america1',
    username: 'usa', // u/usa
    snoovatarUrl: 'snoo-america1.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-canada',
    username: 'canada', // r/canada
    snoovatarUrl: 'snoo-canada.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-canada1',
    username: 'canada', // u/canada
    snoovatarUrl: 'snoo-canada1.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-china',
    username: 'China', // r/China
    snoovatarUrl: 'snoo-china.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-china1',
    username: 'China', // u/China
    snoovatarUrl: 'snoo-china1.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-india',
    username: 'india', // r/india
    snoovatarUrl: 'snoo-india.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-india1',
    username: 'india', // u/india
    snoovatarUrl: 'snoo-india1.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-japan',
    username: 'japan', // r/japan
    snoovatarUrl: 'snoo-japan.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-japan1',
    username: 'japan', // u/japan
    snoovatarUrl: 'snoo-japan1.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-korea',
    username: 'korea', // r/korea
    snoovatarUrl: 'snoo-korea.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-korea1',
    username: 'korea', // u/korea
    snoovatarUrl: 'snoo-korea1.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-turkey',
    username: 'Turkey', // r/Turkey
    snoovatarUrl: 'snoo-turkey.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-turkey2',
    username: 'Turkey', // u/Turkey
    snoovatarUrl: 'snoo-turkey2.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-unitedkingdom',
    username: 'unitedkingdom', // r/unitedkingdom
    snoovatarUrl: 'snoo-unitedkingdom.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-unitedkingdom1',
    username: 'unitedkingdom', // u/unitedkingdom
    snoovatarUrl: 'snoo-unitedkingdom1.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-ukraine',
    username: 'ukraine', // r/ukraine
    snoovatarUrl: 'snoo-ukraine.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-ukraine1',
    username: 'ukraine', // u/ukraine
    snoovatarUrl: 'snoo-ukraine1.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },

  // 🌍 Countries - Singles (3)
  {
    id: 'snoo-dubai',
    username: 'dubai', // r/dubai
    snoovatarUrl: 'snoo-dubai.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-southafrica',
    username: 'southafrica', // r/southafrica
    snoovatarUrl: 'snoo-southafrica.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-spain',
    username: 'spain', // r/spain
    snoovatarUrl: 'snoo-spain.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },

  // 🤖 AI/Tech (9)
  {
    id: 'snoo-chatgpt',
    username: 'ChatGPT', // u/ChatGPT
    snoovatarUrl: 'snoo-chatgpt.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-claude',
    username: 'ClaudeAI', // u/ClaudeAI
    snoovatarUrl: 'snoo-claude.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-gemini',
    username: 'GeminiAI', // u/GeminiAI
    snoovatarUrl: 'snoo-gemini.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-grok',
    username: 'GrokAI', // u/GrokAI
    snoovatarUrl: 'snoo-grok.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-perplexity',
    username: 'perplexity_ai', // r/perplexity_ai
    snoovatarUrl: 'snoo-perplexity.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-perplexity1',
    username: 'perplexity_ai', // u/perplexity_ai
    snoovatarUrl: 'snoo-perplexity1.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-devvit',
    username: 'devvit', // r/devvit
    snoovatarUrl: 'snoo-devvit.png',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
  {
    id: 'snoo-kiro',
    username: 'KiroAI', // u/KiroAI
    snoovatarUrl: 'snoo-kiro.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },

  
  {
    id: 'snoo-lgbt-special',
    username: 'lgbt', // r/lgbt 
    snoovatarUrl: 'snoo-lgbt.jpg',
    eloRating: 1200,
    totalRatings: 0,
    smashCount: 0,
    passCount: 0,
    dateJoined: new Date().toISOString(),
    isInitialProfile: true,
  },
] as const;
