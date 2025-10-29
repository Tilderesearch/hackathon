import React from 'react';
import { SnoovatarProfile } from '../../shared/types/api';
import { navigateTo } from '@devvit/web/client';
import { AssetService } from '../services/assetService';

interface RatingResultProps {
  profile: SnoovatarProfile;
  userRating: 'smash' | 'pass';
  newElo: number;
  onContinue: () => void;
}

export const RatingResult: React.FC<RatingResultProps> = ({ 
  profile, 
  userRating, 
  newElo, 
  onContinue 
}) => {
  const handleUsernameClick = () => {
    navigateTo(`https://www.reddit.com/user/${profile.username}`);
  };

  const eloChange = newElo - profile.eloRating;
  const eloChangeText = eloChange > 0 ? `+${eloChange}` : `${eloChange}`;
  const eloChangeColor = eloChange > 0 ? 'text-green-600' : 'text-red-600';

  return (
    <div className="glass-card p-8 w-full max-w-md mx-auto text-center relative">
      {/* Rating Result Header */}
      <div className="mb-6">
        <div className={`text-heading-large font-bold mb-2 ${userRating === 'smash' ? 'text-red-500' : 'text-blue-500'}`}>
          {userRating === 'smash' ? 'Smashed!' : 'Passed!'}
        </div>
      </div>

      {/* Snoovatar */}
      <div className="mb-4">
        <div className="w-32 h-32 mx-auto rounded-full overflow-hidden bg-gradient-to-br from-orange-400 to-red-500 p-2">
          <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
            <img
              src={AssetService.resolveAssetUrl(profile.snoovatarUrl)}
              alt={`${profile.username}'s Snoovatar`}
              className="w-28 h-28 rounded-full object-cover"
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
      <div className="mb-4">
        <button
          onClick={handleUsernameClick}
          className="enhanced-username-button"
          aria-label={`View ${profile.username}'s Reddit profile`}
        >
          u/{profile.username}
        </button>
      </div>

      {/* ELO Rating Change */}
      <div className="mb-4">
        <div className="text-body-medium text-gray-600">New ELO Rating</div>
        <div className="flex items-center justify-center gap-2">
          <span className="text-heading-medium font-bold text-gray-800">{newElo}</span>
          <span className={`text-body-medium font-semibold ${eloChangeColor}`}>
            ({eloChangeText})
          </span>
        </div>
      </div>

      {/* Rating Stats - Now Revealed */}
      <div className="flex justify-center gap-4 mb-6 text-body-medium text-gray-600">
        <div className="text-center">
          <div className="font-semibold text-green-600 font-instrument-serif">{profile.smashCount}</div>
          <div className="text-xs font-instrument-serif">Smash</div>
        </div>
        <div className="text-center">
          <div className="font-semibold text-blue-600 font-instrument-serif">{profile.passCount}</div>
          <div className="text-xs font-instrument-serif">Pass</div>
        </div>
        <div className="text-center">
          <div className="font-semibold text-gray-700 font-instrument-serif">{profile.totalRatings}</div>
          <div className="text-xs font-instrument-serif">Total</div>
        </div>
      </div>

      {/* Continue Button */}
      <button
        className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-4 px-12 rounded-full transition-all duration-300 text-button text-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 active:scale-95 border-4 border-gray-500 hover:border-gray-400 mx-auto"
        onClick={onContinue}
        aria-label="Continue to next profile"
        style={{ minWidth: '200px', maxWidth: '300px' }}
      >
        NEXT
      </button>
    </div>
  );
};
