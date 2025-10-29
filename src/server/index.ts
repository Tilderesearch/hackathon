import express from 'express';
import {
  InitResponse,
  IncrementResponse,
  DecrementResponse,
  GameInitResponse,
  RandomCardResponse,
  RateRequest,
  RateResponse,
  JoinGameResponse,
  LeaderboardResponse,
  SnoovatarProfile,
  GameSession,
  ErrorResponse,
} from '../shared/types/api';
import { redis, reddit, createServer, context, getServerPort } from '@devvit/web/server';
import { createPost } from './core/post';
import { ELOService } from './services/ELOService';
import { GameSessionService } from './services/GameSessionService';
import { DEFAULT_PROFILES } from '../shared/constants';

const app = express();

// Middleware for JSON body parsing
app.use(express.json());
// Middleware for URL-encoded body parsing
app.use(express.urlencoded({ extended: true }));
// Middleware for plain text body parsing
app.use(express.text());

const router = express.Router();

// Initialize services
const eloService = new ELOService();
const sessionService = new GameSessionService();

// Helper function to safely extract profile data from Redis
function createProfileFromRedisData(
  profileData: Record<string, string | undefined>,
  fallbackId: string
): SnoovatarProfile {
  const safeGet = (key: string, fallback: string): string => {
    const value = profileData[key];
    return value !== undefined ? value : fallback;
  };

  return {
    id: safeGet('id', fallbackId),
    username: safeGet('username', fallbackId),
    snoovatarUrl: safeGet('snoovatarUrl', ''),
    eloRating: parseInt(safeGet('eloRating', '1200')),
    totalRatings: parseInt(safeGet('totalRatings', '0')),
    smashCount: parseInt(safeGet('smashCount', '0')),
    passCount: parseInt(safeGet('passCount', '0')),
    dateJoined: safeGet('dateJoined', new Date().toISOString()),
    isInitialProfile: safeGet('isInitialProfile', 'false') === 'true',
  };
}

// Initialize default profiles on server start
async function initializeDefaultProfiles() {
  try {
    const existingProfiles = await redis.get('profiles:initialized');
    const profilesVersion = await redis.get('profiles:version');
    const currentVersion = '3.0'; // Using client-side asset resolution

    if (!existingProfiles || profilesVersion !== currentVersion) {
      if (existingProfiles) {
        console.log('Updating default profiles to new version...');
        // Clear existing profiles to update with correct URLs
        const existingProfileIds = await redis.zRange('profiles:all', 0, -1);
        for (const profileData of existingProfileIds) {
          const profileId = profileData.member;
          if (profileId.startsWith('default-')) {
            await redis.del(`profile:${profileId}`);
            await redis.zRem('profiles:all', [profileId]);
          }
        }
      }
      console.log('Initializing default Snoovatar profiles...');

      // Initialize profiles in a transaction-like manner
      let successCount = 0;

      for (const profile of DEFAULT_PROFILES) {
        try {
          // Store just the filename - client will resolve the full URL
          const actualSnoovatarUrl = profile.snoovatarUrl;
          console.log(`✓ Storing asset filename: ${actualSnoovatarUrl}`);

          // Store profile data
          await redis.hSet(`profile:${profile.id}`, {
            id: profile.id,
            username: profile.username,
            snoovatarUrl: actualSnoovatarUrl,
            eloRating: profile.eloRating.toString(),
            totalRatings: profile.totalRatings.toString(),
            smashCount: profile.smashCount.toString(),
            passCount: profile.passCount.toString(),
            dateJoined: profile.dateJoined,
            isInitialProfile: profile.isInitialProfile.toString(),
          });

          // Add to profiles list for random selection
          await redis.zAdd('profiles:all', { member: profile.id, score: 0 });

          successCount++;
          console.log(`✓ Initialized profile: ${profile.username} (${profile.id})`);
        } catch (profileError) {
          console.error(`Failed to initialize profile ${profile.id}:`, profileError);
        }
      }

      if (successCount === DEFAULT_PROFILES.length) {
        // Mark as initialized only if all profiles were created successfully
        await redis.set('profiles:initialized', 'true');
        await redis.set('profiles:version', currentVersion);
        console.log(`✅ Successfully initialized all ${successCount} default profiles`);
      } else {
        console.warn(
          `⚠️ Only ${successCount}/${DEFAULT_PROFILES.length} profiles initialized successfully`
        );
      }
    } else {
      console.log('Default profiles already initialized, skipping...');
    }
  } catch (error) {
    console.error('❌ Critical error initializing default profiles:', error);
    // Don't throw here to prevent server startup failure
  }
}

// Track if profiles have been initialized
let profilesInitialized = false;

// Lazy initialization helper
async function ensureProfilesInitialized() {
  if (!profilesInitialized) {
    await initializeDefaultProfiles();
    profilesInitialized = true;
  }
}

// Game initialization endpoint
router.get<{}, GameInitResponse | ErrorResponse>(
  '/api/game/init',
  async (_req, res): Promise<void> => {
    // Ensure default profiles are initialized
    await ensureProfilesInitialized();

    const { postId } = context;

    if (!postId) {
      console.error('API Game Init Error: postId not found in devvit context');
      res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_POST_ID',
          message: 'postId is required but missing from context',
        },
      });
      return;
    }

    try {
      const username = await reddit.getCurrentUsername();
      const userId = username ?? 'anonymous';

      // Get or create user session
      let session: GameSession;
      const existingSession = await redis.get(`session:${userId}`);

      if (existingSession) {
        session = JSON.parse(existingSession);
        // Reset session if needed
        const totalProfiles = await redis.zCard('profiles:all');
        session = sessionService.resetSessionIfNeeded(session, totalProfiles);
      } else {
        session = sessionService.createSession(userId);
      }

      // Save updated session
      await redis.set(`session:${userId}`, JSON.stringify(session));

      // Get user profile if they've joined
      let userProfile: SnoovatarProfile | undefined;
      if (session.hasJoined) {
        const profileData = await redis.hGetAll(`profile:${userId}`);
        if (profileData && Object.keys(profileData).length > 0) {
          userProfile = createProfileFromRedisData(profileData, userId);
        }
      }

      const response: GameInitResponse = {
        type: 'game-init',
        currentUser: userId,
        hasJoined: session.hasJoined,
        playCount: session.playCount,
        postId,
      };

      if (userProfile) {
        response.userProfile = userProfile;
      }

      res.json(response);
    } catch (error) {
      console.error(`API Game Init Error for post ${postId}:`, error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INIT_ERROR',
          message: 'Failed to initialize game',
          details: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }
);

// Legacy init endpoint (keeping for compatibility)
router.get<{ postId: string }, InitResponse | { status: string; message: string }>(
  '/api/init',
  async (_req, res): Promise<void> => {
    const { postId } = context;

    if (!postId) {
      console.error('API Init Error: postId not found in devvit context');
      res.status(400).json({
        status: 'error',
        message: 'postId is required but missing from context',
      });
      return;
    }

    try {
      const [count, username] = await Promise.all([
        redis.get('count'),
        reddit.getCurrentUsername(),
      ]);

      res.json({
        type: 'init',
        postId: postId,
        count: count ? parseInt(count) : 0,
        username: username ?? 'anonymous',
      });
    } catch (error) {
      console.error(`API Init Error for post ${postId}:`, error);
      let errorMessage = 'Unknown error during initialization';
      if (error instanceof Error) {
        errorMessage = `Initialization failed: ${error.message}`;
      }
      res.status(400).json({ status: 'error', message: errorMessage });
    }
  }
);

// Get random card endpoint
router.get<{}, RandomCardResponse | ErrorResponse>(
  '/api/game/card',
  async (_req, res): Promise<void> => {
    try {
      // Ensure default profiles are initialized
      await ensureProfilesInitialized();
      // Ensure default profiles are initialized
      await ensureProfilesInitialized();
      const username = await reddit.getCurrentUsername();
      const userId = username ?? 'anonymous';

      // Get user session
      const sessionData = await redis.get(`session:${userId}`);
      if (!sessionData) {
        res.status(400).json({
          success: false,
          error: {
            code: 'NO_SESSION',
            message: 'User session not found. Please initialize game first.',
          },
        });
        return;
      }

      const session: GameSession = JSON.parse(sessionData);

      // Get all available profiles
      const allProfilesData = await redis.zRange('profiles:all', 0, -1);
      const allProfileIds = allProfilesData.map((item) => item.member);

      // Get unrated profiles for this session
      const unratedProfiles = sessionService.getUnratedProfiles(session, allProfileIds);

      if (unratedProfiles.length === 0) {
        // Reset session if all profiles have been rated
        const resetSession = sessionService.resetSessionIfNeeded(session, allProfileIds.length);
        await redis.set(`session:${userId}`, JSON.stringify(resetSession));

        // Try again with reset session
        const newUnratedProfiles = sessionService.getUnratedProfiles(resetSession, allProfileIds);
        if (newUnratedProfiles.length === 0) {
          res.status(400).json({
            success: false,
            error: {
              code: 'NO_PROFILES',
              message: 'No profiles available for rating.',
            },
          });
          return;
        }
      }

      // Select random profile from unrated ones
      const availableProfiles = unratedProfiles.length > 0 ? unratedProfiles : allProfileIds;
      const randomIndex = Math.floor(Math.random() * availableProfiles.length);
      const selectedProfileId = availableProfiles[randomIndex];

      if (!selectedProfileId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'NO_PROFILE_SELECTED',
            message: 'Failed to select a profile for rating.',
          },
        });
        return;
      }

      // Get profile data
      const profileData = await redis.hGetAll(`profile:${selectedProfileId}`);

      if (!profileData || Object.keys(profileData).length === 0) {
        res.status(404).json({
          success: false,
          error: {
            code: 'PROFILE_NOT_FOUND',
            message: 'Selected profile not found.',
          },
        });
        return;
      }

      const profile = createProfileFromRedisData(profileData, selectedProfileId);

      res.json({
        type: 'random-card',
        profile,
        excludeIds: session.ratedProfiles,
      });
    } catch (error) {
      console.error('API Random Card Error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'CARD_ERROR',
          message: 'Failed to get random card',
          details: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }
);

// Legacy increment endpoint (keeping for compatibility)
router.post<{ postId: string }, IncrementResponse | { status: string; message: string }, unknown>(
  '/api/increment',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId is required',
      });
      return;
    }

    res.json({
      count: await redis.incrBy('count', 1),
      postId,
      type: 'increment',
    });
  }
);

// Rate profile endpoint
router.post<{}, RateResponse | ErrorResponse, RateRequest>(
  '/api/game/rate',
  async (req, res): Promise<void> => {
    try {
      const { targetUserId, rating } = req.body;

      if (!targetUserId || !rating || !['smash', 'pass'].includes(rating)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_REQUEST',
            message: 'targetUserId and rating (smash/pass) are required',
          },
        });
        return;
      }

      const username = await reddit.getCurrentUsername();
      const userId = username ?? 'anonymous';

      // Get user session
      const sessionData = await redis.get(`session:${userId}`);
      if (!sessionData) {
        res.status(400).json({
          success: false,
          error: {
            code: 'NO_SESSION',
            message: 'User session not found. Please initialize game first.',
          },
        });
        return;
      }

      const session: GameSession = JSON.parse(sessionData);

      // Check if profile has already been rated in this session
      if (sessionService.hasRatedProfile(session, targetUserId)) {
        // Instead of failing, auto-reset the session and allow the rating
        console.log(`Profile ${targetUserId} already rated, auto-resetting session for ${userId}`);
        const allProfilesData = await redis.zRange('profiles:all', 0, -1);
        const allProfileIds = allProfilesData.map((item) => item.member);
        const resetSession = sessionService.resetSessionIfNeeded(session, allProfileIds.length);
        await redis.set(`session:${userId}`, JSON.stringify(resetSession));

        // Continue with the rating using the reset session
        console.log(`Session reset for ${userId}, proceeding with rating`);
      }

      // Get target profile
      const profileData = await redis.hGetAll(`profile:${targetUserId}`);
      if (!profileData || Object.keys(profileData).length === 0) {
        res.status(404).json({
          success: false,
          error: {
            code: 'PROFILE_NOT_FOUND',
            message: 'Target profile not found.',
          },
        });
        return;
      }

      const safeGetRating = (key: string, fallback: string): string => {
        const value = profileData[key];
        return value !== undefined ? value : fallback;
      };

      const currentRating = parseInt(safeGetRating('eloRating', '1200'));
      const raterRating = eloService.getDefaultRating(); // Anonymous rater rating

      // Calculate new ELO rating
      const newRating = eloService.calculateNewRating(currentRating, raterRating, rating);

      // Update profile stats
      const totalRatings = parseInt(safeGetRating('totalRatings', '0')) + 1;
      const smashCount = parseInt(safeGetRating('smashCount', '0')) + (rating === 'smash' ? 1 : 0);
      const passCount = parseInt(safeGetRating('passCount', '0')) + (rating === 'pass' ? 1 : 0);

      // Save updated profile
      await redis.hSet(`profile:${targetUserId}`, {
        ...profileData,
        eloRating: newRating.toString(),
        totalRatings: totalRatings.toString(),
        smashCount: smashCount.toString(),
        passCount: passCount.toString(),
      });

      // Update user session
      const updatedSession = sessionService.updateSessionAfterRating(session, targetUserId);
      await redis.set(`session:${userId}`, JSON.stringify(updatedSession));

      // Check if should show onboarding
      const shouldShowOnboarding = sessionService.shouldShowOnboardingPrompt(updatedSession);

      res.json({
        type: 'rate',
        success: true,
        newElo: newRating,
        playCount: updatedSession.playCount,
        shouldShowOnboarding,
      });
    } catch (error) {
      console.error('API Rate Error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'RATE_ERROR',
          message: 'Failed to process rating',
          details: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }
);

// Legacy decrement endpoint (keeping for compatibility)
router.post<{ postId: string }, DecrementResponse | { status: string; message: string }, unknown>(
  '/api/decrement',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId is required',
      });
      return;
    }

    res.json({
      count: await redis.incrBy('count', -1),
      postId,
      type: 'decrement',
    });
  }
);

// Join game endpoint
router.post<{}, JoinGameResponse | ErrorResponse>(
  '/api/game/join',
  async (_req, res): Promise<void> => {
    try {
      const username = await reddit.getCurrentUsername();
      if (!username) {
        res.status(401).json({
          success: false,
          error: {
            code: 'NOT_AUTHENTICATED',
            message: 'User must be authenticated to join the game.',
          },
        });
        return;
      }

      const userId = username;

      // Check if user already has a profile
      const existingProfile = await redis.hGetAll(`profile:${userId}`);
      if (existingProfile && Object.keys(existingProfile).length > 0) {
        res.json({
          type: 'join-game',
          success: true,
          userProfile: createProfileFromRedisData(existingProfile, userId),
        });
        return;
      }

      // Get user's Snoovatar URL using the proper Devvit API
      let snoovatarUrl: string;

      try {
        // First try to get the user's actual Snoovatar
        const userSnoovatarUrl = await reddit.getSnoovatarUrl(username);
        if (userSnoovatarUrl) {
          snoovatarUrl = userSnoovatarUrl;
          console.log(`Successfully retrieved Snoovatar for ${username}: ${snoovatarUrl}`);
        } else {
          // Use public asset path for fallback
          snoovatarUrl = '/assets/default-icon.png';
          console.log(`No Snoovatar found for ${username}, using fallback asset`);
        }
      } catch (error) {
        console.warn(`Failed to fetch Snoovatar for ${username}:`, error);
        // Use fallback asset path
        snoovatarUrl = '/assets/default-icon.png';
      }

      // Create new user profile
      const newProfile: SnoovatarProfile = {
        id: userId,
        username,
        snoovatarUrl,
        eloRating: eloService.getDefaultRating(),
        totalRatings: 0,
        smashCount: 0,
        passCount: 0,
        dateJoined: new Date().toISOString(),
        isInitialProfile: false,
      };

      // Save profile to Redis
      await redis.hSet(`profile:${userId}`, {
        id: newProfile.id,
        username: newProfile.username,
        snoovatarUrl: newProfile.snoovatarUrl,
        eloRating: newProfile.eloRating.toString(),
        totalRatings: newProfile.totalRatings.toString(),
        smashCount: newProfile.smashCount.toString(),
        passCount: newProfile.passCount.toString(),
        dateJoined: newProfile.dateJoined,
        isInitialProfile: newProfile.isInitialProfile.toString(),
      });

      // Store Snoovatar URL in separate hash for leaderboard (as recommended by Devvit docs)
      await redis.hSet('snoovatars', { [username]: snoovatarUrl });

      // Add to profiles list
      await redis.zAdd('profiles:all', { member: userId, score: 0 });

      // Update user session to mark as joined
      const sessionData = await redis.get(`session:${userId}`);
      if (sessionData) {
        const session: GameSession = JSON.parse(sessionData);
        const updatedSession = sessionService.updateSessionAfterOnboarding(session, true);
        await redis.set(`session:${userId}`, JSON.stringify(updatedSession));
      }

      res.json({
        type: 'join-game',
        success: true,
        userProfile: newProfile,
      });
    } catch (error) {
      console.error('API Join Game Error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'JOIN_ERROR',
          message: 'Failed to join game',
          details: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }
);

// Get current user's Snoovatar URL endpoint
router.get<{}, { snoovatarUrl: string } | ErrorResponse>(
  '/api/user/snoovatar',
  async (_req, res): Promise<void> => {
    try {
      const username = await reddit.getCurrentUsername();
      if (!username) {
        res.status(401).json({
          success: false,
          error: {
            code: 'NOT_AUTHENTICATED',
            message: 'User must be authenticated to get Snoovatar.',
          },
        });
        return;
      }

      // Try to get from Redis first (if user has joined)
      let snoovatarUrl = await redis.hGet('snoovatars', username);

      if (!snoovatarUrl) {
        // If not in Redis, try to get from Reddit API
        try {
          const userSnoovatarUrl = await reddit.getSnoovatarUrl(username);
          if (userSnoovatarUrl) {
            snoovatarUrl = userSnoovatarUrl;
          } else {
            snoovatarUrl = '/assets/default-icon.png'; // Use public asset path
          }
        } catch (error) {
          console.warn(`Failed to fetch Snoovatar for ${username}:`, error);
          snoovatarUrl = '/assets/default-icon.png'; // Use public asset path
        }
      }

      res.json({
        snoovatarUrl,
      });
    } catch (error) {
      console.error('API Get Snoovatar Error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'SNOOVATAR_ERROR',
          message: 'Failed to get Snoovatar',
          details: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }
);

// Get leaderboard endpoint - optimized for thousands of users
router.get<{}, LeaderboardResponse | ErrorResponse>(
  '/api/game/leaderboard',
  async (_req, res): Promise<void> => {
    try {
      const currentUsername = await reddit.getCurrentUsername();

      // Get all profile IDs
      const profilesData = await redis.zRange('profiles:all', 0, -1);
      const profileIds = profilesData.map((item) => item.member);

      if (profileIds.length === 0) {
        res.json({
          type: 'leaderboard',
          profiles: [],
          total: 0,
          currentUserRank: null,
        });
        return;
      }

      // Get all profiles with their ratings (this is still needed for sorting by ELO)
      const profiles: SnoovatarProfile[] = [];

      for (const profileId of profileIds) {
        const profileData = await redis.hGetAll(`profile:${profileId}`);
        if (profileData && Object.keys(profileData).length > 0) {
          profiles.push(createProfileFromRedisData(profileData, profileId));
        }
      }

      // Sort by ELO rating (descending)
      profiles.sort((a, b) => b.eloRating - a.eloRating);

      // Get top 10 profiles
      const topProfiles = profiles.slice(0, 10);

      // Find current user's rank and profile (if they've joined)
      let currentUserRank: { rank: number; profile: SnoovatarProfile } | null = null;

      if (currentUsername) {
        const userIndex = profiles.findIndex((p) => p.username === currentUsername);
        if (userIndex !== -1 && profiles[userIndex]) {
          currentUserRank = {
            rank: userIndex + 1, // 1-based ranking
            profile: profiles[userIndex],
          };
        }
      }

      res.json({
        type: 'leaderboard',
        profiles: topProfiles,
        total: profiles.length,
        currentUserRank,
      });
    } catch (error) {
      console.error('API Leaderboard Error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'LEADERBOARD_ERROR',
          message: 'Failed to get leaderboard',
          details: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }
);

router.post('/internal/on-app-install', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      status: 'success',
      message: `Post created in subreddit ${context.subredditName} with id ${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

router.post('/internal/menu/post-create', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

// Debug endpoint to clear user session (for testing)
router.post('/api/debug/clear-session', async (_req, res): Promise<void> => {
  try {
    const username = await reddit.getCurrentUsername();
    if (username) {
      await redis.del(`session:${username}`);
      res.json({ success: true, message: 'Session cleared' });
    } else {
      res.status(400).json({ success: false, message: 'No user found' });
    }
  } catch (error) {
    console.error('Error clearing session:', error);
    res.status(500).json({ success: false, message: 'Failed to clear session' });
  }
});

// Debug endpoint to clear ALL Redis data (for testing)
router.post('/api/debug/clear-all', async (_req, res): Promise<void> => {
  try {
    // Clear specific keys
    await redis.del('profiles:initialized');
    await redis.del('profiles:version');

    // Clear profiles list
    const profilesData = await redis.zRange('profiles:all', 0, -1);
    for (const profileData of profilesData) {
      await redis.del(`profile:${profileData.member}`);
    }
    await redis.del('profiles:all');

    // Clear current user session
    const username = await reddit.getCurrentUsername();
    if (username) {
      await redis.del(`session:${username}`);
      await redis.del(`profile:${username}`);
    }

    res.json({ success: true, message: 'All Redis data cleared' });
  } catch (error) {
    console.error('Error clearing all data:', error);
    res.status(500).json({ success: false, message: 'Failed to clear all data' });
  }
});

// Simple endpoint to reset session without clearing profiles
router.post('/api/debug/reset-session', async (_req, res): Promise<void> => {
  try {
    const username = await reddit.getCurrentUsername();
    if (username) {
      // Create a completely fresh session
      const freshSession = sessionService.createSession(username);
      await redis.set(`session:${username}`, JSON.stringify(freshSession));
      res.json({ success: true, message: 'Session reset successfully' });
    } else {
      res.status(400).json({ success: false, message: 'No user found' });
    }
  } catch (error) {
    console.error('Error resetting session:', error);
    res.status(500).json({ success: false, message: 'Failed to reset session' });
  }
});

// Use router middleware
app.use(router);

// Get port from environment variable with fallback
const port = getServerPort();

const server = createServer(app);
server.on('error', (err) => console.error(`server error; ${err.stack}`));
server.listen(port);
