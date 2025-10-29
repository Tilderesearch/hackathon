import { GameSession } from '../../shared/types/api';
import { ONBOARDING_CONSTANTS, GAME_CONSTANTS } from '../../shared/constants';

export class GameSessionService {
  private readonly PROMPT_INTERVALS = ONBOARDING_CONSTANTS.PROMPT_INTERVALS;
  private readonly SESSION_DURATION_MS = GAME_CONSTANTS.SESSION_DURATION_HOURS * 60 * 60 * 1000;

  /**
   * Create a new game session for a user
   * @param userId - User identifier
   * @returns New GameSession object
   */
  createSession(userId: string): GameSession {
    return {
      userId,
      playCount: 0,
      ratedProfiles: [],
      lastOnboardingPrompt: 0,
      hasJoined: false,
      sessionStartTime: new Date().toISOString(),
    };
  }

  /**
   * Update session after a user rates a profile
   * @param session - Current session
   * @param ratedProfileId - ID of the profile that was rated
   * @returns Updated session
   */
  updateSessionAfterRating(session: GameSession, ratedProfileId: string): GameSession {
    return {
      ...session,
      playCount: session.playCount + 1,
      ratedProfiles: [...session.ratedProfiles, ratedProfileId],
    };
  }

  /**
   * Check if user should see onboarding prompt
   * @param session - Current session
   * @returns True if onboarding prompt should be shown
   */
  shouldShowOnboardingPrompt(session: GameSession): boolean {
    if (session.hasJoined) {
      return false;
    }

    const nextInterval = this.getNextPromptInterval(session.lastOnboardingPrompt);
    return session.playCount >= nextInterval;
  }

  /**
   * Update session after showing onboarding prompt
   * @param session - Current session
   * @param accepted - Whether user accepted the invitation
   * @returns Updated session
   */
  updateSessionAfterOnboarding(session: GameSession, accepted: boolean): GameSession {
    return {
      ...session,
      lastOnboardingPrompt: session.playCount,
      hasJoined: accepted || session.hasJoined,
    };
  }

  /**
   * Get the next prompt interval based on current prompt count
   * @param lastPromptAt - Play count when last prompt was shown
   * @returns Next play count to show prompt
   */
  private getNextPromptInterval(lastPromptAt: number): number {
    // Find the next interval that's greater than lastPromptAt
    const nextInterval = this.PROMPT_INTERVALS.find(interval => interval > lastPromptAt);
    
    // If no interval found, use exponential backoff from the last interval
    if (!nextInterval) {
      const lastInterval = this.PROMPT_INTERVALS[this.PROMPT_INTERVALS.length - 1];
      if (!lastInterval) {
        // Fallback if no intervals are defined
        return lastPromptAt + 30;
      }
      const multiplier = Math.floor(lastPromptAt / lastInterval);
      return lastInterval * (multiplier + 1);
    }
    
    return nextInterval;
  }

  /**
   * Check if a profile has already been rated in this session
   * @param session - Current session
   * @param profileId - Profile ID to check
   * @returns True if profile has been rated recently (more lenient)
   */
  hasRatedProfile(session: GameSession, profileId: string): boolean {
    // Only prevent re-rating if it was one of the last 3 profiles rated
    // This prevents immediate re-rating but allows cycling through profiles
    const recentRatings = session.ratedProfiles.slice(-3);
    return recentRatings.includes(profileId);
  }

  /**
   * Get list of profiles that haven't been rated in this session
   * @param session - Current session
   * @param allProfileIds - All available profile IDs
   * @returns Array of unrated profile IDs
   */
  getUnratedProfiles(session: GameSession, allProfileIds: string[]): string[] {
    return allProfileIds.filter(id => !this.hasRatedProfile(session, id));
  }

  /**
   * Check if session is expired
   * @param session - Session to check
   * @returns True if session is expired
   */
  isSessionExpired(session: GameSession): boolean {
    const sessionStart = new Date(session.sessionStartTime).getTime();
    const now = new Date().getTime();
    return (now - sessionStart) > this.SESSION_DURATION_MS;
  }

  /**
   * Reset session if expired or if most profiles have been rated
   * @param session - Current session
   * @param totalProfileCount - Total number of available profiles
   * @returns Reset session or original session
   */
  resetSessionIfNeeded(session: GameSession, totalProfileCount: number): GameSession {
    // Reset more aggressively - when 80% of profiles are rated or session expired
    const shouldReset = this.isSessionExpired(session) || 
                       session.ratedProfiles.length >= Math.max(1, Math.floor(totalProfileCount * 0.8));

    if (shouldReset) {
      return {
        ...session,
        playCount: session.playCount, // Keep play count for onboarding
        ratedProfiles: [],
        sessionStartTime: new Date().toISOString(),
      };
    }

    return session;
  }

  /**
   * Get session statistics
   * @param session - Session to analyze
   * @returns Session statistics
   */
  getSessionStats(session: GameSession) {
    const sessionDuration = new Date().getTime() - new Date(session.sessionStartTime).getTime();
    const sessionHours = sessionDuration / (1000 * 60 * 60);

    return {
      playCount: session.playCount,
      ratedProfilesCount: session.ratedProfiles.length,
      hasJoined: session.hasJoined,
      sessionDurationHours: Math.round(sessionHours * 100) / 100,
      nextOnboardingPrompt: this.getNextPromptInterval(session.lastOnboardingPrompt),
      isExpired: this.isSessionExpired(session),
    };
  }
}
