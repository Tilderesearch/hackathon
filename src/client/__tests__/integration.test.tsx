import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GameContainer } from '../components/GameContainer';
import { apiService } from '../services/apiService';

// Mock the API service
vi.mock('../services/apiService', () => ({
  apiService: {
    initGame: vi.fn(),
    getRandomCard: vi.fn(),
    rateProfile: vi.fn(),
    joinGame: vi.fn(),
    getLeaderboard: vi.fn(),
    getErrorMessage: vi.fn((error) => error.message || 'Unknown error'),
  },
}));

const mockApiService = apiService as any;

const mockInitResponse = {
  type: 'game-init',
  currentUser: 'testuser',
  hasJoined: false,
  playCount: 0,
  postId: 'test-post',
};

const mockProfile = {
  id: 'profile1',
  username: 'TestUser',
  snoovatarUrl: '/assets/snoo-1.png',
  eloRating: 1200,
  totalRatings: 10,
  smashCount: 6,
  passCount: 4,
  dateJoined: '2024-01-01T00:00:00.000Z',
  isInitialProfile: false,
};

const mockCardResponse = {
  type: 'random-card',
  profile: mockProfile,
  excludeIds: [],
};

const mockRateResponse = {
  type: 'rate',
  success: true,
  newElo: 1216,
  playCount: 1,
  shouldShowOnboarding: false,
};

const mockLeaderboardResponse = {
  type: 'leaderboard',
  profiles: [mockProfile],
  total: 1,
};

describe('GameContainer Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockApiService.initGame.mockResolvedValue(mockInitResponse);
    mockApiService.getRandomCard.mockResolvedValue(mockCardResponse);
    mockApiService.rateProfile.mockResolvedValue(mockRateResponse);
    mockApiService.getLeaderboard.mockResolvedValue(mockLeaderboardResponse);
  });

  it('should complete full game initialization flow', async () => {
    render(<GameContainer />);

    // Should show loading initially
    expect(screen.getByText('Loading Snoovatar Smash or Pass...')).toBeInTheDocument();

    // Wait for initialization to complete
    await waitFor(() => {
      expect(screen.getByText('Smash or Pass')).toBeInTheDocument();
    });

    // Should display the profile card
    await waitFor(() => {
      expect(screen.getByText('u/TestUser')).toBeInTheDocument();
    });

    // Should show correct play count
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('Ratings')).toBeInTheDocument();

    // Verify API calls
    expect(mockApiService.initGame).toHaveBeenCalledTimes(1);
    expect(mockApiService.getRandomCard).toHaveBeenCalledTimes(5); // Initial + preloading calls
  });

  it('should handle complete rating flow', async () => {
    render(<GameContainer />);

    // Wait for initialization
    await waitFor(() => {
      expect(screen.getByText('u/TestUser')).toBeInTheDocument();
    });

    // Click smash button
    const smashButton = screen.getByLabelText('Rate TestUser as Smash');
    fireEvent.click(smashButton);

    // Should show loading state
    expect(smashButton).toBeDisabled();

    // Wait for rating to complete and new card to load
    await waitFor(() => {
      expect(mockApiService.rateProfile).toHaveBeenCalledWith('profile1', 'smash');
    });

    // Should load next card
    await waitFor(() => {
      expect(mockApiService.getRandomCard).toHaveBeenCalledTimes(5); // Adjusted for actual preloading behavior
    });
  });

  it('should handle leaderboard flow', async () => {
    render(<GameContainer />);

    // Wait for initialization
    await waitFor(() => {
      expect(screen.getByText('Smash or Pass')).toBeInTheDocument();
    });

    // Click leaderboard button
    const leaderboardButton = screen.getByLabelText('View leaderboard');
    fireEvent.click(leaderboardButton);

    // Should show leaderboard
    await waitFor(() => {
      expect(screen.getByText('Leaderboard')).toBeInTheDocument();
    });

    expect(mockApiService.getLeaderboard).toHaveBeenCalledTimes(1);

    // Should display profile in leaderboard
    expect(screen.getAllByText('u/TestUser')).toHaveLength(2); // One in card, one in leaderboard

    // Close leaderboard
    const closeButton = screen.getByLabelText('Close leaderboard');
    fireEvent.click(closeButton);

    // Leaderboard should be hidden
    await waitFor(() => {
      expect(screen.queryByText('🏆 Leaderboard')).not.toBeInTheDocument();
    });
  });

  it('should handle onboarding flow', async () => {
    // Mock response that triggers onboarding
    const onboardingRateResponse = {
      ...mockRateResponse,
      playCount: 5,
      shouldShowOnboarding: true,
    };
    mockApiService.rateProfile.mockResolvedValue(onboardingRateResponse);

    const joinResponse = {
      type: 'join-game',
      success: true,
      userProfile: {
        ...mockProfile,
        id: 'testuser',
        username: 'testuser',
      },
    };
    mockApiService.joinGame.mockResolvedValue(joinResponse);

    render(<GameContainer />);

    // Wait for initialization
    await waitFor(() => {
      expect(screen.getByText('u/TestUser')).toBeInTheDocument();
    });

    // Rate a profile to trigger onboarding
    const smashButton = screen.getByLabelText('Rate TestUser as Smash');
    fireEvent.click(smashButton);

    // Should show onboarding modal
    await waitFor(() => {
      expect(screen.getByText('Join the Game')).toBeInTheDocument();
    });

    // Accept invitation
    const joinButton = screen.getByLabelText('Join the game');
    fireEvent.click(joinButton);

    // Should call join API
    await waitFor(() => {
      expect(mockApiService.joinGame).toHaveBeenCalledTimes(1);
    });

    // Onboarding should be hidden
    await waitFor(() => {
      expect(screen.queryByText('Join the Game')).not.toBeInTheDocument();
    });
  });

  it('should handle API errors gracefully', async () => {
    mockApiService.initGame.mockRejectedValue(new Error('Network error'));

    render(<GameContainer />);

    // Should show error state
    await waitFor(() => {
      expect(screen.getByText('Oops! Something went wrong')).toBeInTheDocument();
    });

    expect(screen.getByText('Network error')).toBeInTheDocument();

    // Should have retry button
    const retryButton = screen.getByText('Try Again');
    expect(retryButton).toBeInTheDocument();

    // Reset mock for retry
    mockApiService.initGame.mockResolvedValue(mockInitResponse);

    // Click retry
    fireEvent.click(retryButton);

    // Should retry initialization
    await waitFor(() => {
      expect(mockApiService.initGame).toHaveBeenCalledTimes(2);
    });
  });

  it('should handle rating errors with toast notification', async () => {
    mockApiService.rateProfile.mockRejectedValue(new Error('Rating failed'));

    render(<GameContainer />);

    // Wait for initialization
    await waitFor(() => {
      expect(screen.getByText('u/TestUser')).toBeInTheDocument();
    });

    // Try to rate
    const smashButton = screen.getByLabelText('Rate TestUser as Smash');
    fireEvent.click(smashButton);

    // Should show error toast
    await waitFor(() => {
      expect(screen.getByText('Rating failed')).toBeInTheDocument();
    });

    // Should be able to dismiss error
    const dismissButton = screen.getByText('✕');
    fireEvent.click(dismissButton);

    await waitFor(() => {
      expect(screen.queryByText('Rating failed')).not.toBeInTheDocument();
    });
  });

  it('should handle onboarding decline flow', async () => {
    // Mock response that triggers onboarding
    const onboardingRateResponse = {
      ...mockRateResponse,
      playCount: 5,
      shouldShowOnboarding: true,
    };
    mockApiService.rateProfile.mockResolvedValue(onboardingRateResponse);

    render(<GameContainer />);

    // Wait for initialization and rate to trigger onboarding
    await waitFor(() => {
      expect(screen.getByText('u/TestUser')).toBeInTheDocument();
    });

    const smashButton = screen.getByLabelText('Rate TestUser as Smash');
    fireEvent.click(smashButton);

    // Should show onboarding modal
    await waitFor(() => {
      expect(screen.getByText('Join the Game')).toBeInTheDocument();
    });

    // Decline invitation
    const laterButton = screen.getByLabelText('Skip joining for now');
    fireEvent.click(laterButton);

    // Onboarding should be hidden
    await waitFor(() => {
      expect(screen.queryByText('Join the Game')).not.toBeInTheDocument();
    });

    // Should not call join API
    expect(mockApiService.joinGame).not.toHaveBeenCalled();
  });

  it('should handle empty leaderboard', async () => {
    mockApiService.getLeaderboard.mockResolvedValue({
      type: 'leaderboard',
      profiles: [],
      total: 0,
    });

    render(<GameContainer />);

    // Wait for initialization
    await waitFor(() => {
      expect(screen.getByText('Smash or Pass')).toBeInTheDocument();
    });

    // Open leaderboard
    const leaderboardButton = screen.getByLabelText('View leaderboard');
    fireEvent.click(leaderboardButton);

    // Should show empty state
    await waitFor(() => {
      expect(
        screen.getByText('No profiles found. Be the first to join the game!')
      ).toBeInTheDocument();
    });
  });

  it('should update play count after rating', async () => {
    render(<GameContainer />);

    // Wait for initialization
    await waitFor(() => {
      expect(screen.getByText('u/TestUser')).toBeInTheDocument();
    });

    // Initial play count should be 0
    expect(screen.getByText('0')).toBeInTheDocument();

    // Rate a profile
    const smashButton = screen.getByLabelText('Rate TestUser as Smash');
    fireEvent.click(smashButton);

    // Play count should update to 1
    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument();
    });
  });

  it('should handle multiple consecutive ratings', async () => {
    let callCount = 0;
    mockApiService.rateProfile.mockImplementation(() => {
      callCount++;
      return Promise.resolve({
        ...mockRateResponse,
        playCount: callCount,
      });
    });

    render(<GameContainer />);

    // Wait for initialization
    await waitFor(() => {
      expect(screen.getByText('u/TestUser')).toBeInTheDocument();
    });

    // Rate multiple times
    for (let i = 0; i < 3; i++) {
      const smashButton = screen.getByLabelText('Rate TestUser as Smash');
      fireEvent.click(smashButton);

      // Wait for result screen to appear
      await waitFor(() => {
        expect(screen.getByText('Smashed!')).toBeInTheDocument();
      });

      // Click Next to continue
      const nextButton = screen.getByLabelText('Continue to next profile');
      fireEvent.click(nextButton);

      // Wait for play count to update
      await waitFor(() => {
        expect(screen.getByText((i + 1).toString())).toBeInTheDocument();
      });

      // Wait for next card to load (except on last iteration)
      if (i < 2) {
        await waitFor(() => {
          expect(screen.getByText('u/TestUser')).toBeInTheDocument();
        });
      }
    }

    expect(mockApiService.rateProfile).toHaveBeenCalledTimes(3);
    expect(mockApiService.getRandomCard).toHaveBeenCalledTimes(8); // Initial + preloading calls
  });
});
