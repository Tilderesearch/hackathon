import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UserOnboarding } from '../UserOnboarding';

// Mock the API service
vi.mock('../services/apiService', () => ({
  apiService: {
    getUserSnoovatar: vi.fn().mockResolvedValue('/assets/snoo-1.png'),
  },
}));

vi.mock('../services/assetService', () => ({
  AssetService: {
    resolveAssetUrl: vi.fn((filename) => `/assets/${filename}`),
    getFallbackUrl: vi.fn(() => 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MCIgZmlsbD0iI0ZGNDUwMCIvPjx0ZXh0IHg9IjUwIiB5PSI1NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0id2hpdGUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyMCI+Pz88L3RleHQ+PC9zdmc+'),
  },
}));

describe('UserOnboarding', () => {
  it('should display first prompt message for 5 plays', () => {
    const mockOnAccept = vi.fn();
    const mockOnDecline = vi.fn();
    const mockOnClose = vi.fn();
    
    render(
      <UserOnboarding
        playCount={5}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Join the Game')).toBeInTheDocument();
    expect(screen.getByText('Add your Snoovatar to the mix!')).toBeInTheDocument();
    expect(screen.getByText('Let others rate you and climb the leaderboard.')).toBeInTheDocument();
  });

  it('should display second prompt message for 10 plays', () => {
    const mockOnAccept = vi.fn();
    const mockOnDecline = vi.fn();
    const mockOnClose = vi.fn();
    
    render(
      <UserOnboarding
        playCount={10}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Ready to Join?')).toBeInTheDocument();
    expect(screen.getByText("You're getting good at this!")).toBeInTheDocument();
    expect(screen.getByText('Add your Snoovatar and compete.')).toBeInTheDocument();
  });

  it('should display third prompt message for 30 plays', () => {
    const mockOnAccept = vi.fn();
    const mockOnDecline = vi.fn();
    const mockOnClose = vi.fn();
    
    render(
      <UserOnboarding
        playCount={30}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Join the Leaderboard')).toBeInTheDocument();
    expect(screen.getByText('Time to show your Snoovatar!')).toBeInTheDocument();
    expect(screen.getByText('Compete with other players.')).toBeInTheDocument();
  });

  it('should display legend prompt message for high play counts', () => {
    const mockOnAccept = vi.fn();
    const mockOnDecline = vi.fn();
    const mockOnClose = vi.fn();
    
    render(
      <UserOnboarding
        playCount={100}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Last Chance')).toBeInTheDocument();
    expect(screen.getByText('Join the competition!')).toBeInTheDocument();
    expect(screen.getByText('Add your Snoovatar now.')).toBeInTheDocument();
  });

  it('should display correct play count', () => {
    const mockOnAccept = vi.fn();
    const mockOnDecline = vi.fn();
    const mockOnClose = vi.fn();
    
    render(
      <UserOnboarding
        playCount={15}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('15')).toBeInTheDocument();
    expect(screen.getByText('Ratings Given')).toBeInTheDocument();
  });

  it('should call onAccept when join button is clicked', () => {
    const mockOnAccept = vi.fn();
    const mockOnDecline = vi.fn();
    const mockOnClose = vi.fn();
    
    render(
      <UserOnboarding
        playCount={5}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    const joinButton = screen.getByLabelText('Join the game');
    fireEvent.click(joinButton);

    expect(mockOnAccept).toHaveBeenCalledTimes(1);
  });

  it('should call onDecline when later button is clicked', () => {
    const mockOnAccept = vi.fn();
    const mockOnDecline = vi.fn();
    const mockOnClose = vi.fn();
    
    render(
      <UserOnboarding
        playCount={5}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    const laterButton = screen.getByLabelText('Skip joining for now');
    fireEvent.click(laterButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when close link is clicked', () => {
    const mockOnAccept = vi.fn();
    const mockOnDecline = vi.fn();
    const mockOnClose = vi.fn();
    
    render(
      <UserOnboarding
        playCount={5}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    const closeLink = screen.getByLabelText('Skip joining for now');
    fireEvent.click(closeLink);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should display join and decline buttons', () => {
    const mockOnAccept = vi.fn();
    const mockOnDecline = vi.fn();
    const mockOnClose = vi.fn();
    
    render(
      <UserOnboarding
        playCount={5}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('🎯 Join the Game')).toBeInTheDocument();
    expect(screen.getByText('Skip for Now')).toBeInTheDocument();
  });

  it('should display contextual subtitle based on play count', () => {
    const mockOnAccept = vi.fn();
    const mockOnDecline = vi.fn();
    const mockOnClose = vi.fn();
    
    render(
      <UserOnboarding
        playCount={5}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Let others rate you and climb the leaderboard.')).toBeInTheDocument();
  });

  it('should apply correct CSS classes for modal styling', () => {
    const mockOnAccept = vi.fn();
    const mockOnDecline = vi.fn();
    const mockOnClose = vi.fn();
    
    const { container } = render(
      <UserOnboarding
        playCount={5}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    expect(container.querySelector('.glass-card')).toBeInTheDocument();
    expect(container.querySelector('.bg-green-500')).toBeInTheDocument();
    expect(container.querySelector('.border-gray-300')).toBeInTheDocument();
  });

  it('should display correct button text', () => {
    const mockOnAccept = vi.fn();
    const mockOnDecline = vi.fn();
    const mockOnClose = vi.fn();
    
    render(
      <UserOnboarding
        playCount={5}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('🎯 Join the Game')).toBeInTheDocument();
    expect(screen.getByText('Skip for Now')).toBeInTheDocument();
  });

  it('should display different messages based on play count', () => {
    const mockOnAccept = vi.fn();
    const mockOnDecline = vi.fn();
    const mockOnClose = vi.fn();
    
    const { rerender } = render(
      <UserOnboarding
        playCount={15}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Join the Leaderboard')).toBeInTheDocument();
    expect(screen.getByText('Time to show your Snoovatar!')).toBeInTheDocument();

    rerender(
      <UserOnboarding
        playCount={35}
        currentUser="testuser"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Last Chance')).toBeInTheDocument();
    expect(screen.getByText('Join the competition!')).toBeInTheDocument();
  });
});
