import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Leaderboard } from '../Leaderboard';
import { SnoovatarProfile } from '../../../shared/types/api';

vi.mock('../services/assetService', () => ({
  AssetService: {
    resolveAssetUrl: vi.fn((filename) => `/assets/${filename}`),
    getFallbackUrl: vi.fn(
      () =>
        'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MCIgZmlsbD0iI0ZGNDUwMCIvPjx0ZXh0IHg9IjUwIiB5PSI1NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0id2hpdGUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyMCI+Pz48L3RleHQ+PC9zdmc+'
    ),
  },
}));

const mockProfiles: SnoovatarProfile[] = [
  {
    id: 'profile1',
    username: 'TopPlayer',
    snoovatarUrl: '/assets/snoo-1.png',
    eloRating: 1400,
    totalRatings: 20,
    smashCount: 15,
    passCount: 5,
    dateJoined: '2024-01-01T00:00:00.000Z',
    isInitialProfile: false,
  },
  {
    id: 'profile2',
    username: 'SecondPlace',
    snoovatarUrl: '/assets/snoo-2.png',
    eloRating: 1300,
    totalRatings: 18,
    smashCount: 12,
    passCount: 6,
    dateJoined: '2024-01-02T00:00:00.000Z',
    isInitialProfile: false,
  },
  {
    id: 'profile3',
    username: 'ThirdPlace',
    snoovatarUrl: '/assets/snoo-3.png',
    eloRating: 1200,
    totalRatings: 10,
    smashCount: 5,
    passCount: 5,
    dateJoined: '2024-01-03T00:00:00.000Z',
    isInitialProfile: true,
  },
];

describe('Leaderboard', () => {
  it('should render leaderboard title and description', () => {
    const mockOnClose = vi.fn();

    render(
      <Leaderboard
        profiles={mockProfiles}
        total={mockProfiles.length}
        currentUserRank={null}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Leaderboard')).toBeInTheDocument();
    expect(screen.getByText(/Top 10 of \d+ players/)).toBeInTheDocument();
  });

  it('should display all profiles with correct ranking', () => {
    const mockOnClose = vi.fn();

    render(
      <Leaderboard
        profiles={mockProfiles}
        total={mockProfiles.length}
        currentUserRank={null}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('1')).toBeInTheDocument(); // First place
    expect(screen.getByText('2')).toBeInTheDocument(); // Second place
    expect(screen.getByText('3')).toBeInTheDocument(); // Third place

    expect(screen.getByText('u/TopPlayer')).toBeInTheDocument();
    expect(screen.getByText('u/SecondPlace')).toBeInTheDocument();
    expect(screen.getByText('u/ThirdPlace')).toBeInTheDocument();
  });

  it('should display ELO ratings correctly', () => {
    const mockOnClose = vi.fn();

    render(
      <Leaderboard
        profiles={mockProfiles}
        total={mockProfiles.length}
        currentUserRank={null}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('1400')).toBeInTheDocument();
    expect(screen.getByText('1300')).toBeInTheDocument();
    expect(screen.getByText('1200')).toBeInTheDocument();
  });

  it('should calculate and display win rates correctly', () => {
    const mockOnClose = vi.fn();

    render(
      <Leaderboard
        profiles={mockProfiles}
        total={mockProfiles.length}
        currentUserRank={null}
        onClose={mockOnClose}
      />
    );

    // TopPlayer: 15/20 = 75%
    expect(screen.getByText('20 ratings')).toBeInTheDocument();
    expect(screen.getByText('75% smash rate')).toBeInTheDocument();

    // SecondPlace: 12/18 = 67%
    expect(screen.getByText('18 ratings')).toBeInTheDocument();
    expect(screen.getByText('67% smash rate')).toBeInTheDocument();

    // ThirdPlace: 5/10 = 50%
    expect(screen.getByText('10 ratings')).toBeInTheDocument();
    expect(screen.getByText('50% smash rate')).toBeInTheDocument();
  });

  it('should highlight current user when provided', () => {
    const mockOnClose = vi.fn();

    render(
      <Leaderboard
        profiles={mockProfiles}
        total={mockProfiles.length}
        currentUserRank={null}
        onClose={mockOnClose}
        currentUser="SecondPlace"
      />
    );

    expect(screen.getByText('You')).toBeInTheDocument();

    // Check that the current user badge exists
    expect(screen.getByText('You')).toBeInTheDocument();

    // Find the user row by looking for the specific styling pattern
    const userRows = screen.getByText('You').closest('[class*="bg-blue-50"]');
    expect(userRows).toBeTruthy();
  });

  it('should call onClose when close button is clicked', () => {
    const mockOnClose = vi.fn();

    render(
      <Leaderboard
        profiles={mockProfiles}
        total={mockProfiles.length}
        currentUserRank={null}
        onClose={mockOnClose}
      />
    );

    const closeButton = screen.getByLabelText('Close leaderboard');
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should display empty state when no profiles provided', () => {
    const mockOnClose = vi.fn();

    render(<Leaderboard profiles={[]} total={0} currentUserRank={null} onClose={mockOnClose} />);

    expect(
      screen.getByText('No profiles found. Be the first to join the game!')
    ).toBeInTheDocument();
  });

  it('should display smash and pass counts', () => {
    const mockOnClose = vi.fn();

    render(
      <Leaderboard
        profiles={mockProfiles}
        total={mockProfiles.length}
        currentUserRank={null}
        onClose={mockOnClose}
      />
    );

    // Check for smash counts (15, 12, 5)
    const smashCounts = screen.getAllByText('15');
    expect(smashCounts.length).toBeGreaterThan(0);

    const smashCounts12 = screen.getAllByText('12');
    expect(smashCounts12.length).toBeGreaterThan(0);

    // Check for pass counts (5, 6, 5)
    const passCounts = screen.getAllByText('6');
    expect(passCounts.length).toBeGreaterThan(0);
  });

  it('should handle image load errors', () => {
    const mockOnClose = vi.fn();

    render(
      <Leaderboard
        profiles={mockProfiles}
        total={mockProfiles.length}
        currentUserRank={null}
        onClose={mockOnClose}
      />
    );

    const images = screen.getAllByRole('img');
    const firstImage = images[0] as HTMLImageElement;

    // Ensure we have an image to test
    expect(firstImage).toBeDefined();

    // Simulate image load error
    fireEvent.error(firstImage);

    expect(firstImage.src).toContain('data:image/svg+xml');
  });

  it('should display rank numbers for positions beyond 3rd place', () => {
    const extendedProfiles = [
      ...mockProfiles,
      {
        id: 'profile4',
        username: 'FourthPlace',
        snoovatarUrl: '/assets/snoo-4.png',
        eloRating: 1100,
        totalRatings: 8,
        smashCount: 3,
        passCount: 5,
        dateJoined: '2024-01-04T00:00:00.000Z',
        isInitialProfile: true,
      },
    ];

    const mockOnClose = vi.fn();

    render(
      <Leaderboard
        profiles={extendedProfiles}
        total={extendedProfiles.length}
        currentUserRank={null}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('#4')).toBeInTheDocument();
  });

  it('should apply correct CSS classes for modal styling', () => {
    const mockOnClose = vi.fn();

    const { container } = render(
      <Leaderboard
        profiles={mockProfiles}
        total={mockProfiles.length}
        currentUserRank={null}
        onClose={mockOnClose}
      />
    );

    expect(container.querySelector('.glass-card')).toBeInTheDocument();
    expect(container.querySelector('.bg-red-500')).toBeInTheDocument();
  });

  it('should handle zero total ratings without division by zero', () => {
    const profileWithZeroRatings: SnoovatarProfile = {
      id: 'profile-zero',
      username: 'NewPlayer',
      snoovatarUrl: '/assets/snoo-new.png',
      eloRating: 1200,
      totalRatings: 0,
      smashCount: 0,
      passCount: 0,
      dateJoined: '2024-01-05T00:00:00.000Z',
      isInitialProfile: false,
    };

    const mockOnClose = vi.fn();

    render(
      <Leaderboard
        profiles={[profileWithZeroRatings]}
        total={1}
        currentUserRank={null}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('0 ratings')).toBeInTheDocument();
    expect(screen.getByText('0% smash rate')).toBeInTheDocument();
  });
});
