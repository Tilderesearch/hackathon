import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RatingCard } from '../RatingCard';
import { SnoovatarProfile } from '../../../shared/types/api';

vi.mock('../services/assetService', () => ({
  AssetService: {
    resolveAssetUrl: vi.fn((filename) => `/assets/${filename}`),
    getFallbackUrl: vi.fn(
      () =>
        'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MCIgZmlsbD0iI0ZGNDUwMCIvPjx0ZXh0IHg9IjUwIiB5PSI1NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0id2hpdGUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyMCI+Pz88L3RleHQ+PC9zdmc+'
    ),
  },
}));

const mockProfile: SnoovatarProfile = {
  id: 'test-profile',
  username: 'TestUser',
  snoovatarUrl: '/assets/snoo-1.png',
  eloRating: 1250,
  totalRatings: 15,
  smashCount: 10,
  passCount: 5,
  dateJoined: '2024-01-01T00:00:00.000Z',
  isInitialProfile: false,
};

describe('RatingCard', () => {
  it('should render profile information correctly', () => {
    const mockOnRate = vi.fn();

    render(<RatingCard profile={mockProfile} onRate={mockOnRate} loading={false} />);

    expect(screen.getByText('u/TestUser')).toBeInTheDocument();
    expect(screen.getByText('Smash')).toBeInTheDocument();
    expect(screen.getByText('Pass')).toBeInTheDocument();
  });

  it('should display profile image with correct alt text', () => {
    const mockOnRate = vi.fn();

    render(<RatingCard profile={mockProfile} onRate={mockOnRate} loading={false} />);

    const image = screen.getByAltText("TestUser's Snoovatar");
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', '/assets/snoo-1.png');
  });

  it('should call onRate with "smash" when smash button is clicked', () => {
    const mockOnRate = vi.fn();

    render(<RatingCard profile={mockProfile} onRate={mockOnRate} loading={false} />);

    const smashButton = screen.getByLabelText('Rate TestUser as Smash');
    fireEvent.click(smashButton);

    expect(mockOnRate).toHaveBeenCalledWith('smash');
  });

  it('should call onRate with "pass" when pass button is clicked', () => {
    const mockOnRate = vi.fn();

    render(<RatingCard profile={mockProfile} onRate={mockOnRate} loading={false} />);

    const passButton = screen.getByLabelText('Rate TestUser as Pass');
    fireEvent.click(passButton);

    expect(mockOnRate).toHaveBeenCalledWith('pass');
  });

  it('should disable buttons and show loading state when loading', () => {
    const mockOnRate = vi.fn();

    render(<RatingCard profile={mockProfile} onRate={mockOnRate} loading={true} />);

    const smashButton = screen.getByLabelText('Rate TestUser as Smash');
    const passButton = screen.getByLabelText('Rate TestUser as Pass');

    expect(smashButton).toBeDisabled();
    expect(passButton).toBeDisabled();
    expect(screen.getAllByText('...')).toHaveLength(2); // Both buttons show loading
  });

  it('should not call onRate when buttons are clicked while loading', () => {
    const mockOnRate = vi.fn();

    render(<RatingCard profile={mockProfile} onRate={mockOnRate} loading={true} />);

    const smashButton = screen.getByLabelText('Rate TestUser as Smash');
    fireEvent.click(smashButton);

    expect(mockOnRate).not.toHaveBeenCalled();
  });

  it('should show loading overlay when loading', () => {
    const mockOnRate = vi.fn();

    render(<RatingCard profile={mockProfile} onRate={mockOnRate} loading={true} />);

    const loadingSpinners = screen.getAllByText('...');
    expect(loadingSpinners).toHaveLength(2); // Both buttons show loading
  });

  it('should handle image load error by showing fallback', () => {
    const mockOnRate = vi.fn();

    render(<RatingCard profile={mockProfile} onRate={mockOnRate} loading={false} />);

    const image = screen.getByAltText("TestUser's Snoovatar") as HTMLImageElement;

    // Simulate image load error
    fireEvent.error(image);

    expect(image.src).toContain('data:image/svg+xml');
  });

  it('should display correct button text when not loading', () => {
    const mockOnRate = vi.fn();

    render(<RatingCard profile={mockProfile} onRate={mockOnRate} loading={false} />);

    expect(screen.getByText('Smash')).toBeInTheDocument();
    expect(screen.getByText('Pass')).toBeInTheDocument();
  });

  it('should apply correct CSS classes for styling', () => {
    const mockOnRate = vi.fn();

    const { container } = render(
      <RatingCard profile={mockProfile} onRate={mockOnRate} loading={false} />
    );

    expect(container.querySelector('.glass-card')).toBeInTheDocument();
    expect(container.querySelector('.corner-button')).toBeInTheDocument();
    expect(container.querySelector('.smash-button-corner')).toBeInTheDocument();
    expect(container.querySelector('.pass-button-corner')).toBeInTheDocument();
  });
});
