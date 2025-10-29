import React from 'react';

interface LeaderboardButtonProps {
  onClick: () => void;
  className?: string;
}

const LeaderboardIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 3h18v2H3V3zm0 4h18v2H3V7zm0 4h18v2H3v-2zm0 4h18v2H3v-2zm0 4h18v2H3v-2z"/>
    <circle cx="6" cy="8" r="1"/>
    <circle cx="6" cy="12" r="1"/>
    <circle cx="6" cy="16" r="1"/>
    <circle cx="6" cy="20" r="1"/>
  </svg>
);

export const LeaderboardButton: React.FC<LeaderboardButtonProps> = ({ 
  onClick, 
  className = "" 
}) => {
  return (
    <button
      onClick={onClick}
      className={`leaderboard-icon-button ${className}`}
      aria-label="View leaderboard"
    >
      <LeaderboardIcon />
    </button>
  );
};
