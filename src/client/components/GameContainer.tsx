import React, { useState, useEffect } from 'react';
import { SnoovatarProfile } from '../../shared/types/api';
import { apiService } from '../services/apiService';
import { preloadingService } from '../services/preloadingService';
import { RatingCard } from './RatingCard';
import { RatingResult } from './RatingResult';
import { Leaderboard } from './Leaderboard';
import { UserOnboarding } from './UserOnboarding';
import { LeaderboardButton } from './LeaderboardButton';

interface GameState {
  currentCard: SnoovatarProfile | null;
  playCount: number;
  showLeaderboard: boolean;
  showOnboarding: boolean;
  showRatingResult: boolean;
  lastRating: 'smash' | 'pass' | null;
  lastEloChange: number | null;
  userJoined: boolean;
  currentUser: string;
  leaderboardData: {
    profiles: SnoovatarProfile[];
    total: number;
    currentUserRank: {
      rank: number;
      profile: SnoovatarProfile;
    } | null;
  };
  loading: boolean;
  error: string | null;
}

export const GameContainer: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    currentCard: null,
    playCount: 0,
    showLeaderboard: false,
    showOnboarding: false,
    showRatingResult: false,
    lastRating: null,
    lastEloChange: null,
    userJoined: false,
    currentUser: '',
    leaderboardData: {
      profiles: [],
      total: 0,
      currentUserRank: null,
    },
    loading: true,
    error: null,
  });

  const [ratingLoading, setRatingLoading] = useState(false);

  // Initialize game on component mount
  useEffect(() => {
    initializeGame();

    // Check font loading and apply fallback if needed
    const checkFontLoaded = () => {
      if (document.fonts && document.fonts.check) {
        return document.fonts.check('1em "Instrument Serif"');
      }
      return false;
    };

    const timer = setTimeout(() => {
      if (!checkFontLoaded()) {
        document.body.classList.add('font-fallback');
        console.warn('Instrument Serif font failed to load, using fallback');
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const initializeGame = async () => {
    try {
      setGameState((prev) => ({ ...prev, loading: true, error: null }));

      const initData = await apiService.initGame();

      setGameState((prev) => ({
        ...prev,
        currentUser: initData.currentUser,
        playCount: initData.playCount,
        userJoined: initData.hasJoined,
      }));

      // Initialize preloading and get first card
      const firstCard = await preloadingService.initializePreloading();

      setGameState((prev) => ({
        ...prev,
        currentCard: firstCard,
        loading: false,
        error: firstCard ? null : 'Failed to load initial card',
      }));
    } catch (error) {
      console.error('Failed to initialize game:', error);
      setGameState((prev) => ({
        ...prev,
        loading: false,
        error: apiService.getErrorMessage(error as Error),
      }));
    }
  };

  const loadNextCard = async () => {
    try {
      // Use preloaded profile for instant loading
      const nextProfile = await preloadingService.getNextProfile();

      if (nextProfile) {
        setGameState((prev) => ({
          ...prev,
          currentCard: nextProfile,
          error: null,
        }));
      } else {
        // Fallback to direct API call if preloading fails
        const cardData = await apiService.getRandomCard();
        setGameState((prev) => ({
          ...prev,
          currentCard: cardData.profile,
          error: null,
        }));
      }
    } catch (error) {
      console.error('Failed to load card:', error);
      setGameState((prev) => ({
        ...prev,
        error: apiService.getErrorMessage(error as Error),
      }));
    }
  };

  const handleRate = async (rating: 'smash' | 'pass') => {
    if (!gameState.currentCard || ratingLoading || gameState.showRatingResult) return;

    try {
      setRatingLoading(true);

      const rateData = await apiService.rateProfile(gameState.currentCard.id, rating);

      setGameState((prev) => ({
        ...prev,
        playCount: rateData.playCount,
        showOnboarding: rateData.shouldShowOnboarding && !prev.userJoined,
        showRatingResult: true,
        lastRating: rating,
        lastEloChange: rateData.newElo,
      }));
    } catch (error) {
      console.error('Failed to rate profile:', error);
      setGameState((prev) => ({
        ...prev,
        error: apiService.getErrorMessage(error as Error),
      }));
      setRatingLoading(false);
    }
    // Don't set loading to false here - let the result screen handle it
  };

  const handleContinueAfterRating = async () => {
    // Get next profile immediately (should be preloaded)
    const nextProfile = await preloadingService.getNextProfile();

    setGameState((prev) => ({
      ...prev,
      showRatingResult: false,
      lastRating: null,
      lastEloChange: null,
      currentCard: nextProfile,
      error: nextProfile ? null : 'Failed to load next card',
    }));

    setRatingLoading(false); // Reset loading state

    // If preloading failed, fallback to API call
    if (!nextProfile) {
      await loadNextCard();
    }
  };

  const handleShowLeaderboard = async () => {
    try {
      const leaderboardData = await apiService.getLeaderboard();
      setGameState((prev) => ({
        ...prev,
        leaderboardData: {
          profiles: leaderboardData.profiles,
          total: leaderboardData.total,
          currentUserRank: leaderboardData.currentUserRank,
        },
        showLeaderboard: true,
      }));
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
      setGameState((prev) => ({
        ...prev,
        error: apiService.getErrorMessage(error as Error),
      }));
    }
  };

  const handleCloseLeaderboard = () => {
    setGameState((prev) => ({
      ...prev,
      showLeaderboard: false,
    }));
  };

  const handleJoinGame = async () => {
    try {
      await apiService.joinGame();
      setGameState((prev) => ({
        ...prev,
        userJoined: true,
        showOnboarding: false,
      }));
    } catch (error) {
      console.error('Failed to join game:', error);
      setGameState((prev) => ({
        ...prev,
        error: apiService.getErrorMessage(error as Error),
      }));
    }
  };

  const handleDeclineOnboarding = () => {
    setGameState((prev) => ({
      ...prev,
      showOnboarding: false,
    }));
  };

  const handleCloseOnboarding = () => {
    setGameState((prev) => ({
      ...prev,
      showOnboarding: false,
    }));
  };

  const handleRetry = () => {
    initializeGame();
  };

  // Loading state
  if (gameState.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-body-large text-gray-700">Loading Snoovatar Smash or Pass...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (gameState.error && !gameState.currentCard) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card p-8 text-center max-w-md">
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <h2 className="text-heading-medium text-gray-800 mb-2">Oops! Something went wrong</h2>
          <p className="text-body-medium text-gray-600 mb-6">{gameState.error}</p>
          <button
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-button"
            onClick={handleRetry}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col p-4 relative">
      {/* Enhanced Leaderboard Button - Fixed Position */}
      <LeaderboardButton onClick={handleShowLeaderboard} />

      {/* Header - Mobile Optimized */}
      <div className="w-full mb-4">
        <div>
          <h1 className="text-heading-large text-gray-800">Smash or Pass</h1>
        </div>
      </div>

      {/* Stats Counter - Aligned with Title */}
      <div className="fixed top-4 right-20 z-30">
        <div className="bg-white/90 backdrop-blur-sm border border-gray-200 rounded-full px-4 py-2 shadow-lg">
          <div className="flex items-center gap-2">
            <div className="text-lg font-bold text-gray-800 font-instrument-serif">
              {gameState.playCount}
            </div>
            <div className="text-xs text-gray-500 font-instrument-serif uppercase tracking-wide">
              Ratings
            </div>
          </div>
        </div>
      </div>

      {/* Main Game Area - Mobile Optimized */}
      <div className="flex-1 flex items-center justify-center w-full">
        {gameState.showRatingResult &&
        gameState.currentCard &&
        gameState.lastRating &&
        gameState.lastEloChange ? (
          <RatingResult
            profile={gameState.currentCard}
            userRating={gameState.lastRating}
            newElo={gameState.lastEloChange}
            onContinue={handleContinueAfterRating}
          />
        ) : gameState.currentCard ? (
          <RatingCard profile={gameState.currentCard} onRate={handleRate} loading={ratingLoading} />
        ) : (
          <div className="glass-card p-6 text-center">
            <div className="text-body-medium text-gray-600">Loading next Snoovatar...</div>
          </div>
        )}
      </div>

      {/* Error Toast */}
      {gameState.error && gameState.currentCard && (
        <div className="fixed bottom-4 left-4 right-4 max-w-md mx-auto">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-body-medium">{gameState.error}</span>
              <button
                onClick={() => setGameState((prev) => ({ ...prev, error: null }))}
                className="text-red-500 hover:text-red-700"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard Modal */}
      {gameState.showLeaderboard && (
        <Leaderboard
          profiles={gameState.leaderboardData.profiles}
          total={gameState.leaderboardData.total}
          currentUserRank={gameState.leaderboardData.currentUserRank}
          onClose={handleCloseLeaderboard}
          currentUser={gameState.currentUser}
        />
      )}

      {/* User Onboarding Modal */}
      {gameState.showOnboarding && (
        <UserOnboarding
          playCount={gameState.playCount}
          currentUser={gameState.currentUser}
          onAccept={handleJoinGame}
          onDecline={handleDeclineOnboarding}
          onClose={handleCloseOnboarding}
        />
      )}
    </div>
  );
};
