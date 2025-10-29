import React from 'react';
import { SnoovatarProfile } from '../../shared/types/api';
import { navigateTo } from '@devvit/web/client';
import { AssetService } from '../services/assetService';

interface RatingCardProps {
  profile: SnoovatarProfile;
  onRate: (rating: 'smash' | 'pass') => void;
  loading: boolean;
}

export const RatingCard: React.FC<RatingCardProps> = ({ profile, onRate, loading }) => {
  const handleSmash = () => {
    if (!loading) {
      onRate('smash');
    }
  };

  const handlePass = () => {
    if (!loading) {
      onRate('pass');
    }
  };

  const handleUsernameClick = () => {
    navigateTo(`https://www.reddit.com/user/${profile.username}`);
  };

  return (
    <div className="glass-card p-8 w-full max-w-lg mx-auto text-center relative min-h-[600px]">
      {/* Large Snoovatar - Main Focus */}
      <div className="mb-8">
        <div className="w-72 h-72 md:w-80 md:h-80 mx-auto rounded-full overflow-hidden bg-gradient-to-br from-orange-400 to-red-500 p-2">
          <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
            <img
              src={AssetService.resolveAssetUrl(profile.snoovatarUrl)}
              alt={`${profile.username}'s Snoovatar`}
              className="w-68 h-68 md:w-76 md:h-76 rounded-full object-cover"
              onError={(e) => {
                const img = e.target as HTMLImageElement;
                if (!img.src.startsWith('data:')) {
                  img.src = AssetService.getFallbackUrl();
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Username - Clickable Link */}
      <div className="mb-16">
        <button
          onClick={handleUsernameClick}
          className="enhanced-username-button"
          aria-label={`View ${profile.username}'s Reddit profile`}
        >
          u/{profile.username}
        </button>
      </div>

      {/* Corner Action Buttons */}
      <button
        className="corner-button smash-button-corner"
        onClick={handleSmash}
        disabled={loading}
        aria-label={`Rate ${profile.username} as Smash`}
      >
        {loading ? '...' : 'Smash'}
      </button>

      <button
        className="corner-button pass-button-corner"
        onClick={handlePass}
        disabled={loading}
        aria-label={`Rate ${profile.username} as Pass`}
      >
        {loading ? '...' : 'Pass'}
      </button>

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 bg-white bg-opacity-50 rounded-3xl flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      )}
    </div>
  );
};
