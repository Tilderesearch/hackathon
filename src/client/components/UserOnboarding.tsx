import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { AssetService } from '../services/assetService';

interface UserOnboardingProps {
  playCount: number;
  currentUser: string;
  onAccept: () => void;
  onDecline: () => void;
  onClose: () => void;
}

export const UserOnboarding: React.FC<UserOnboardingProps> = ({
  playCount,
  currentUser,
  onAccept,
  onDecline,
  onClose,
}) => {
  const [snoovatarUrl, setSnoovatarUrl] = useState<string>(
    AssetService.resolveAssetUrl('default-icon.png')
  );

  // Fetch user's actual Snoovatar URL
  useEffect(() => {
    const fetchSnoovatar = async () => {
      try {
        const url = await apiService.getUserSnoovatar();
        setSnoovatarUrl(url);
      } catch (error) {
        console.warn('Failed to fetch user Snoovatar:', error);
        // Keep fallback URL
      }
    };

    if (currentUser) {
      fetchSnoovatar();
    }
  }, [currentUser]);
  const getPromptMessage = (count: number) => {
    if (count <= 5) {
      return {
        title: 'Join the Game',
        message: 'Add your Snoovatar to the mix!',
        subtitle: 'Let others rate you and climb the leaderboard.',
      };
    } else if (count <= 10) {
      return {
        title: 'Ready to Join?',
        message: "You're getting good at this!",
        subtitle: 'Add your Snoovatar and compete.',
      };
    } else if (count <= 30) {
      return {
        title: 'Join the Leaderboard',
        message: 'Time to show your Snoovatar!',
        subtitle: 'Compete with other players.',
      };
    } else {
      return {
        title: 'Last Chance',
        message: 'Join the competition!',
        subtitle: 'Add your Snoovatar now.',
      };
    }
  };

  const { title, message, subtitle } = getPromptMessage(playCount);

  return (
    <div className="fixed inset-0 bg-white bg-opacity-80 backdrop-blur-sm flex items-center justify-center p-2 z-50">
      <div className="glass-card max-w-xs w-full max-h-[85vh] overflow-y-auto mx-2">
        {/* Header */}
        <div className="p-3 text-center">
          {/* User Snoovatar */}
          <div className="mb-3">
            <div className="w-16 h-16 mx-auto rounded-full overflow-hidden bg-gradient-to-br from-orange-400 to-red-500 p-1">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                <img
                  src={snoovatarUrl}
                  alt={`${currentUser}'s Snoovatar`}
                  className="w-14 h-14 rounded-full object-cover"
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    if (!img.src.startsWith('data:')) {
                      img.src = AssetService.getFallbackUrl();
                    }
                  }}
                />
              </div>
            </div>
            <div className="mt-1 text-xs text-gray-600">u/{currentUser}</div>
          </div>

          <h2 className="text-lg font-bold text-gray-800 mb-1">{title}</h2>
          <p className="text-sm text-gray-700 mb-1">{message}</p>
          <p className="text-xs text-gray-600">{subtitle}</p>
        </div>

        {/* Stats Display */}
        <div className="px-3 pb-2">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-2 text-center">
            <div className="text-xl font-bold text-gray-800">{playCount}</div>
            <div className="text-xs text-gray-600">Ratings Given</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4">
          <div className="flex flex-col gap-4">
            {/* Primary Action - Join */}
            <button
              className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition-colors text-base shadow-lg"
              onClick={onAccept}
              aria-label="Join the game"
            >
              🎯 Join the Game
            </button>

            {/* Secondary Action - Skip */}
            <button
              className="w-full bg-transparent border-2 border-gray-300 hover:border-gray-400 text-gray-700 hover:text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors text-base"
              onClick={onClose}
              aria-label="Skip joining for now"
            >
              Skip for Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
