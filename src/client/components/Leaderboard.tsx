import React from 'react';
import { SnoovatarProfile } from '../../shared/types/api';
import { AssetService } from '../services/assetService';

interface LeaderboardProps {
  profiles: SnoovatarProfile[];
  total: number;
  currentUserRank: {
    rank: number;
    profile: SnoovatarProfile;
  } | null;
  onClose: () => void;
  currentUser?: string;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ 
  profiles, 
  total, 
  currentUserRank, 
  onClose, 
  currentUser 
}) => {
  const getRankDisplay = (rank: number) => {
    if (rank <= 3) {
      const colors = ['text-yellow-600', 'text-gray-500', 'text-orange-600'];
      return (
        <div className={`w-8 h-8 rounded-full border-2 ${colors[rank - 1]} border-current flex items-center justify-center font-bold`}>
          {rank}
        </div>
      );
    }
    return <span className="text-lg font-bold text-gray-600">#{rank}</span>;
  };

  const getWinRate = (profile: SnoovatarProfile) => {
    if (profile.totalRatings === 0) return 0;
    return Math.round((profile.smashCount / profile.totalRatings) * 100);
  };

  return (
    <div className="fixed inset-0 bg-white bg-opacity-90 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="glass-card max-w-2xl w-full max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-heading-large text-gray-800">
                Leaderboard
              </h2>
              <p className="text-body-medium text-gray-600 mt-1">
                Top 10 of {total} players
              </p>
            </div>
            <button
              className="bg-red-500 hover:bg-red-600 text-white font-semibold w-16 h-16 rounded-full transition-colors flex items-center justify-center text-3xl shadow-lg hover:shadow-xl"
              onClick={onClose}
              aria-label="Close leaderboard"
            >
              ×
            </button>
          </div>
        </div>

        {/* Leaderboard List */}
        <div className="overflow-y-auto" style={{ maxHeight: 'calc(85vh - 200px)' }}>
          {profiles.length === 0 ? (
            <div className="p-8 text-center text-gray-600">
              <p className="text-body-medium">No profiles found. Be the first to join the game!</p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {profiles.map((profile, index) => {
                const rank = index + 1;
                const isCurrentUser = currentUser === profile.username;
                const winRate = getWinRate(profile);

                return (
                  <div
                    key={profile.id}
                    className={`leaderboard-item flex items-center p-4 rounded-lg transition-all duration-200 ${
                      isCurrentUser
                        ? 'bg-blue-50 border-2 border-blue-200'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    {/* Rank */}
                    <div className="flex-shrink-0 w-16 flex justify-center">
                      {getRankDisplay(rank)}
                    </div>

                    {/* Avatar */}
                    <div className="flex-shrink-0 ml-3">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-gradient-to-br from-orange-400 to-red-500 p-0.5">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                          <img
                            src={AssetService.resolveAssetUrl(profile.snoovatarUrl)}
                            alt={`${profile.username}'s Snoovatar`}
                            className="w-10 h-10 rounded-full object-cover"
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

                    {/* User Info */}
                    <div className="flex-grow ml-4 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-body-large font-semibold text-gray-800 truncate">
                          u/{profile.username}
                        </h3>
                        {isCurrentUser && (
                          <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full font-instrument-serif">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-body-medium text-gray-600 flex flex-wrap gap-1">
                        <span>{profile.totalRatings} ratings</span>
                        <span>•</span>
                        <span>{winRate}% smash rate</span>
                      </div>
                    </div>

                    {/* ELO Rating */}
                    <div className="flex-shrink-0 text-right mr-2">
                      <div className="text-heading-medium font-bold text-gray-800">
                        {profile.eloRating}
                      </div>
                      <div className="text-xs text-gray-500 font-instrument-serif">ELO</div>
                    </div>

                    {/* Stats */}
                    <div className="flex-shrink-0 flex gap-2 text-sm">
                      <div className="text-center">
                        <div className="font-semibold text-green-600 font-instrument-serif">
                          {profile.smashCount}
                        </div>
                        <div className="text-xs text-gray-500 font-instrument-serif">Smash</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-red-600 font-instrument-serif">
                          {profile.passCount}
                        </div>
                        <div className="text-xs text-gray-500 font-instrument-serif">Pass</div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Current User's Rank (if not in top 10) */}
              {currentUserRank && currentUserRank.rank > 10 && (
                <>
                  <div className="px-4 py-2">
                    <div className="border-t border-gray-300 flex items-center">
                      <div className="flex-grow border-t border-gray-300"></div>
                      <span className="px-3 text-xs text-gray-500 bg-white">Your Rank</span>
                      <div className="flex-grow border-t border-gray-300"></div>
                    </div>
                  </div>
                  
                  <div className="px-4 pb-4">
                    <div className="leaderboard-item flex items-center p-4 rounded-lg bg-blue-50 border-2 border-blue-200">
                      {/* Rank */}
                      <div className="flex-shrink-0 w-16 flex justify-center">
                        <span className="text-lg font-bold text-blue-600">#{currentUserRank.rank}</span>
                      </div>

                      {/* Avatar */}
                      <div className="flex-shrink-0 ml-3">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-gradient-to-br from-orange-400 to-red-500 p-0.5">
                          <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                            <img
                              src={AssetService.resolveAssetUrl(currentUserRank.profile.snoovatarUrl)}
                              alt={`${currentUserRank.profile.username}'s Snoovatar`}
                              className="w-10 h-10 rounded-full object-cover"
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

                      {/* User Info */}
                      <div className="flex-grow ml-4 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-body-large font-semibold text-gray-800 truncate">
                            u/{currentUserRank.profile.username}
                          </h3>
                          <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full font-instrument-serif">
                            You
                          </span>
                        </div>
                        <div className="text-body-medium text-gray-600 flex flex-wrap gap-1">
                          <span>{currentUserRank.profile.totalRatings} ratings</span>
                          <span>•</span>
                          <span>{getWinRate(currentUserRank.profile)}% smash rate</span>
                        </div>
                      </div>

                      {/* ELO Rating */}
                      <div className="flex-shrink-0 text-right mr-2">
                        <div className="text-heading-medium font-bold text-gray-800">
                          {currentUserRank.profile.eloRating}
                        </div>
                        <div className="text-xs text-gray-500 font-instrument-serif">ELO</div>
                      </div>

                      {/* Stats */}
                      <div className="flex-shrink-0 flex gap-2 text-sm">
                        <div className="text-center">
                          <div className="font-semibold text-green-600 font-instrument-serif">
                            {currentUserRank.profile.smashCount}
                          </div>
                          <div className="text-xs text-gray-500 font-instrument-serif">Smash</div>
                        </div>
                        <div className="text-center">
                          <div className="font-semibold text-red-600 font-instrument-serif">
                            {currentUserRank.profile.passCount}
                          </div>
                          <div className="text-xs text-gray-500 font-instrument-serif">Pass</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
