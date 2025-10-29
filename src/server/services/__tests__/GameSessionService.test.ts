import { describe, it, expect, beforeEach } from 'vitest';
import { GameSessionService } from '../GameSessionService';
import { GameSession } from '../../../shared/types/api';

describe('GameSessionService', () => {
  let sessionService: GameSessionService;

  beforeEach(() => {
    sessionService = new GameSessionService();
  });

  describe('createSession', () => {
    it('should create a new session with default values', () => {
      const userId = 'testUser';
      const session = sessionService.createSession(userId);

      expect(session.userId).toBe(userId);
      expect(session.playCount).toBe(0);
      expect(session.ratedProfiles).toEqual([]);
      expect(session.lastOnboardingPrompt).toBe(0);
      expect(session.hasJoined).toBe(false);
      expect(session.sessionStartTime).toBeDefined();
      expect(new Date(session.sessionStartTime)).toBeInstanceOf(Date);
    });
  });

  describe('updateSessionAfterRating', () => {
    it('should increment play count and add rated profile', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 5,
        ratedProfiles: ['profile1', 'profile2'],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      const updatedSession = sessionService.updateSessionAfterRating(session, 'profile3');

      expect(updatedSession.playCount).toBe(6);
      expect(updatedSession.ratedProfiles).toEqual(['profile1', 'profile2', 'profile3']);
      expect(updatedSession.userId).toBe(session.userId);
    });
  });

  describe('shouldShowOnboardingPrompt', () => {
    it('should show prompt at first interval (5 plays)', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 5,
        ratedProfiles: [],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      expect(sessionService.shouldShowOnboardingPrompt(session)).toBe(true);
    });

    it('should show prompt at second interval (10 plays)', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 10,
        ratedProfiles: [],
        lastOnboardingPrompt: 5,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      expect(sessionService.shouldShowOnboardingPrompt(session)).toBe(true);
    });

    it('should not show prompt if user already joined', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 10,
        ratedProfiles: [],
        lastOnboardingPrompt: 0,
        hasJoined: true,
        sessionStartTime: new Date().toISOString(),
      };

      expect(sessionService.shouldShowOnboardingPrompt(session)).toBe(false);
    });

    it('should not show prompt before reaching interval', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 4,
        ratedProfiles: [],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      expect(sessionService.shouldShowOnboardingPrompt(session)).toBe(false);
    });

    it('should use exponential backoff for high play counts', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 240, // 120 * 2
        ratedProfiles: [],
        lastOnboardingPrompt: 120,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      expect(sessionService.shouldShowOnboardingPrompt(session)).toBe(true);
    });
  });

  describe('updateSessionAfterOnboarding', () => {
    it('should update session when user accepts', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 5,
        ratedProfiles: [],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      const updatedSession = sessionService.updateSessionAfterOnboarding(session, true);

      expect(updatedSession.lastOnboardingPrompt).toBe(5);
      expect(updatedSession.hasJoined).toBe(true);
    });

    it('should update session when user declines', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 5,
        ratedProfiles: [],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      const updatedSession = sessionService.updateSessionAfterOnboarding(session, false);

      expect(updatedSession.lastOnboardingPrompt).toBe(5);
      expect(updatedSession.hasJoined).toBe(false);
    });
  });

  describe('hasRatedProfile', () => {
    it('should return true if profile was rated', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 3,
        ratedProfiles: ['profile1', 'profile2', 'profile3'],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      expect(sessionService.hasRatedProfile(session, 'profile2')).toBe(true);
    });

    it('should return false if profile was not rated', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 3,
        ratedProfiles: ['profile1', 'profile2', 'profile3'],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      expect(sessionService.hasRatedProfile(session, 'profile4')).toBe(false);
    });
  });

  describe('getUnratedProfiles', () => {
    it('should return profiles not yet rated', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 2,
        ratedProfiles: ['profile1', 'profile3'],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      const allProfiles = ['profile1', 'profile2', 'profile3', 'profile4'];
      const unratedProfiles = sessionService.getUnratedProfiles(session, allProfiles);

      expect(unratedProfiles).toEqual(['profile2', 'profile4']);
    });

    it('should return all profiles if none rated', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 0,
        ratedProfiles: [],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      const allProfiles = ['profile1', 'profile2', 'profile3'];
      const unratedProfiles = sessionService.getUnratedProfiles(session, allProfiles);

      expect(unratedProfiles).toEqual(allProfiles);
    });
  });

  describe('isSessionExpired', () => {
    it('should return false for recent session', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 5,
        ratedProfiles: [],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      expect(sessionService.isSessionExpired(session)).toBe(false);
    });

    it('should return true for old session', () => {
      const oldDate = new Date();
      oldDate.setHours(oldDate.getHours() - 25); // 25 hours ago

      const session: GameSession = {
        userId: 'testUser',
        playCount: 5,
        ratedProfiles: [],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: oldDate.toISOString(),
      };

      expect(sessionService.isSessionExpired(session)).toBe(true);
    });
  });

  describe('resetSessionIfNeeded', () => {
    it('should reset session if expired', () => {
      const oldDate = new Date();
      oldDate.setHours(oldDate.getHours() - 25);

      const session: GameSession = {
        userId: 'testUser',
        playCount: 5,
        ratedProfiles: ['profile1', 'profile2'],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: oldDate.toISOString(),
      };

      const resetSession = sessionService.resetSessionIfNeeded(session, 10);

      expect(resetSession.playCount).toBe(5); // Play count preserved
      expect(resetSession.ratedProfiles).toEqual([]); // Rated profiles reset
      expect(new Date(resetSession.sessionStartTime)).toBeInstanceOf(Date);
      expect(resetSession.sessionStartTime).not.toBe(session.sessionStartTime);
    });

    it('should reset session if all profiles rated', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 5,
        ratedProfiles: ['profile1', 'profile2', 'profile3'],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      const resetSession = sessionService.resetSessionIfNeeded(session, 3);

      expect(resetSession.ratedProfiles).toEqual([]);
      expect(resetSession.playCount).toBe(5);
    });

    it('should not reset session if not needed', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 3,
        ratedProfiles: ['profile1', 'profile2'],
        lastOnboardingPrompt: 0,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      const resetSession = sessionService.resetSessionIfNeeded(session, 5);

      expect(resetSession).toBe(session); // Same object returned
    });
  });

  describe('getSessionStats', () => {
    it('should return correct session statistics', () => {
      const session: GameSession = {
        userId: 'testUser',
        playCount: 15,
        ratedProfiles: ['profile1', 'profile2', 'profile3'],
        lastOnboardingPrompt: 10,
        hasJoined: false,
        sessionStartTime: new Date().toISOString(),
      };

      const stats = sessionService.getSessionStats(session);

      expect(stats.playCount).toBe(15);
      expect(stats.ratedProfilesCount).toBe(3);
      expect(stats.hasJoined).toBe(false);
      expect(stats.sessionDurationHours).toBeGreaterThanOrEqual(0);
      expect(stats.nextOnboardingPrompt).toBe(30);
      expect(stats.isExpired).toBe(false);
    });
  });
});
