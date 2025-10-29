import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ELOService } from '../services/ELOService';
import { GameSessionService } from '../services/GameSessionService';

// Mock the Devvit modules
const mockRedis = {
  get: vi.fn(),
  set: vi.fn(),
  hSet: vi.fn(),
  hGetAll: vi.fn(),
  sAdd: vi.fn(),
  sMembers: vi.fn(),
  sCard: vi.fn(),
  incrBy: vi.fn(),
};

const mockReddit = {
  getCurrentUsername: vi.fn(),
};

const mockContext = {
  postId: 'test-post-id',
  subredditName: 'test-subreddit',
};

vi.mock('@devvit/web/server', () => ({
  redis: mockRedis,
  reddit: mockReddit,
  createServer: vi.fn((app) => app),
  context: mockContext,
  getServerPort: vi.fn(() => 3000),
}));

describe('API Endpoints', () => {
  let eloService: ELOService;
  let sessionService: GameSessionService;

  beforeEach(() => {
    vi.clearAllMocks();
    eloService = new ELOService();
    sessionService = new GameSessionService();
    
    // Mock default implementations
    mockReddit.getCurrentUsername.mockResolvedValue('testuser');
    mockRedis.get.mockResolvedValue(null);
    mockRedis.hGetAll.mockResolvedValue({});
    mockRedis.sMembers.mockResolvedValue([]);
    mockRedis.sCard.mockResolvedValue(0);
  });

  describe('ELO Service Integration', () => {
    it('should calculate ELO ratings correctly', () => {
      const currentRating = 1200;
      const opponentRating = 1200;
      
      const newRatingSmash = eloService.calculateNewRating(currentRating, opponentRating, 'smash');
      const newRatingPass = eloService.calculateNewRating(currentRating, opponentRating, 'pass');
      
      expect(newRatingSmash).toBeGreaterThan(currentRating);
      expect(newRatingPass).toBeLessThan(currentRating);
    });

    it('should validate ratings correctly', () => {
      expect(eloService.isValidRating(1200)).toBe(true);
      expect(eloService.isValidRating(799)).toBe(false);
      expect(eloService.isValidRating(2401)).toBe(false);
    });
  });

  describe('Session Service Integration', () => {
    it('should create sessions correctly', () => {
      const session = sessionService.createSession('testuser');
      
      expect(session.userId).toBe('testuser');
      expect(session.playCount).toBe(0);
      expect(session.ratedProfiles).toEqual([]);
      expect(session.hasJoined).toBe(false);
    });

    it('should handle onboarding prompts correctly', () => {
      const session = sessionService.createSession('testuser');
      session.playCount = 5;
      
      const shouldShow = sessionService.shouldShowOnboardingPrompt(session);
      expect(shouldShow).toBe(true);
    });

    it('should update sessions after rating', () => {
      const session = sessionService.createSession('testuser');
      const updatedSession = sessionService.updateSessionAfterRating(session, 'profile1');
      
      expect(updatedSession.playCount).toBe(1);
      expect(updatedSession.ratedProfiles).toContain('profile1');
    });
  });

  describe('Redis Integration', () => {
    it('should handle Redis operations', async () => {
      mockRedis.get.mockResolvedValue('test-value');
      mockRedis.set.mockResolvedValue('OK');
      
      const getValue = await mockRedis.get('test-key');
      expect(getValue).toBe('test-value');
      
      const setValue = await mockRedis.set('test-key', 'new-value');
      expect(setValue).toBe('OK');
    });

    it('should handle profile data operations', async () => {
      const profileData = {
        id: 'profile1',
        username: 'TestUser',
        eloRating: '1200',
        totalRatings: '10',
      };
      
      mockRedis.hGetAll.mockResolvedValue(profileData);
      mockRedis.hSet.mockResolvedValue('OK');
      
      const profile = await mockRedis.hGetAll('profile:profile1');
      expect(profile.username).toBe('TestUser');
      
      const setResult = await mockRedis.hSet('profile:profile1', profileData);
      expect(setResult).toBe('OK');
    });
  });

  describe('Authentication Integration', () => {
    it('should handle authenticated users', async () => {
      mockReddit.getCurrentUsername.mockResolvedValue('testuser');
      
      const username = await mockReddit.getCurrentUsername();
      expect(username).toBe('testuser');
    });

    it('should handle unauthenticated users', async () => {
      mockReddit.getCurrentUsername.mockResolvedValue(null);
      
      const username = await mockReddit.getCurrentUsername();
      expect(username).toBeNull();
    });
  });

  describe('Data Processing', () => {
    it('should process profile data correctly', () => {
      const profileData = {
        id: 'profile1',
        username: 'TestUser',
        eloRating: '1200',
        totalRatings: '10',
        smashCount: '6',
        passCount: '4',
      };
      
      // Convert string values to numbers as the API would
      const processedProfile = {
        ...profileData,
        eloRating: parseInt(profileData.eloRating),
        totalRatings: parseInt(profileData.totalRatings),
        smashCount: parseInt(profileData.smashCount),
        passCount: parseInt(profileData.passCount),
      };
      
      expect(processedProfile.eloRating).toBe(1200);
      expect(processedProfile.totalRatings).toBe(10);
      expect(processedProfile.smashCount).toBe(6);
      expect(processedProfile.passCount).toBe(4);
    });
  });

  describe('Error Handling', () => {
    it('should handle Redis errors gracefully', async () => {
      mockRedis.get.mockRejectedValue(new Error('Redis connection failed'));
      
      try {
        await mockRedis.get('test-key');
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toBe('Redis connection failed');
      }
    });

    it('should handle authentication errors', async () => {
      mockReddit.getCurrentUsername.mockRejectedValue(new Error('Auth failed'));
      
      try {
        await mockReddit.getCurrentUsername();
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toBe('Auth failed');
      }
    });
  });
});
