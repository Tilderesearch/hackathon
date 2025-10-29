# Design Document

## Overview

The Snoovatar Smash or Pass Game is a React-based interactive game built on the Devvit platform that allows Reddit users to rate Snoovatars using a "Smash" or "Pass" mechanism. The system implements an ELO rating algorithm to create dynamic leaderboards and features progressive user onboarding to encourage participation.

## Architecture

### High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Client  │◄──►│  Express Server │◄──►│  Redis Database │
│                 │    │                 │    │                 │
│ - Game UI       │    │ - API Endpoints │    │ - User Profiles │
│ - Leaderboard   │    │ - ELO Logic     │    │ - ELO Ratings   │
│ - User Prompts  │    │ - Reddit API    │    │ - Game Stats    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Component Architecture

The application follows a modular component structure:

- **GameContainer**: Main game orchestrator
- **RatingCard**: Individual Snoovatar display and rating interface
- **Leaderboard**: Rankings display with ELO scores
- **UserOnboarding**: Progressive invitation system
- **ELOService**: Rating calculation and management

## Components and Interfaces

### Client Components

#### GameContainer Component
```typescript
interface GameContainerProps {
  initialData: GameInitData;
}

interface GameState {
  currentCard: SnoovatarProfile | null;
  playCount: number;
  showLeaderboard: boolean;
  showOnboarding: boolean;
  userJoined: boolean;
}
```

#### RatingCard Component
```typescript
interface RatingCardProps {
  profile: SnoovatarProfile;
  onRate: (rating: 'smash' | 'pass') => void;
  loading: boolean;
}
```

#### Leaderboard Component
```typescript
interface LeaderboardProps {
  profiles: SnoovatarProfile[];
  onClose: () => void;
  currentUser?: string;
}
```

#### UserOnboarding Component
```typescript
interface UserOnboardingProps {
  playCount: number;
  onAccept: () => void;
  onDecline: () => void;
  onClose: () => void;
}
```

### Server API Endpoints

#### Game Initialization
```typescript
GET /api/game/init
Response: {
  currentUser: string;
  userProfile?: SnoovatarProfile;
  hasJoined: boolean;
  playCount: number;
}
```

#### Get Random Card
```typescript
GET /api/game/card
Response: {
  profile: SnoovatarProfile;
  excludeIds: string[];
}
```

#### Submit Rating
```typescript
POST /api/game/rate
Body: {
  targetUserId: string;
  rating: 'smash' | 'pass';
}
Response: {
  success: boolean;
  newElo: number;
  playCount: number;
}
```

#### Join Game
```typescript
POST /api/game/join
Response: {
  success: boolean;
  userProfile: SnoovatarProfile;
}
```

#### Get Leaderboard
```typescript
GET /api/game/leaderboard
Response: {
  profiles: SnoovatarProfile[];
  total: number;
}
```

## Data Models

### SnoovatarProfile
```typescript
interface SnoovatarProfile {
  id: string;
  username: string;
  snoovatarUrl: string;
  eloRating: number;
  totalRatings: number;
  smashCount: number;
  passCount: number;
  dateJoined: string;
  isInitialProfile: boolean;
}
```

### GameSession
```typescript
interface GameSession {
  userId: string;
  playCount: number;
  ratedProfiles: string[];
  lastOnboardingPrompt: number;
  hasJoined: boolean;
  sessionStartTime: string;
}
```

### ELORating
```typescript
interface ELORating {
  userId: string;
  currentRating: number;
  ratingHistory: RatingChange[];
}

interface RatingChange {
  timestamp: string;
  oldRating: number;
  newRating: number;
  opponentRating: number;
  result: 'smash' | 'pass';
}
```

## ELO Rating System

### Algorithm Implementation

The ELO system uses the following formula:
- **K-Factor**: 32 (for meaningful rating changes)
- **Expected Score**: E_A = 1 / (1 + 10^((R_B - R_A)/400))
- **New Rating**: R'_A = R_A + K * (S_A - E_A)

Where:
- R_A = Current rating of rated user
- R_B = Rating of rater (default 1200 for anonymous)
- S_A = Actual score (1 for smash, 0 for pass)
- K = K-factor (32)

### Rating Calculations

```typescript
class ELOService {
  private readonly K_FACTOR = 32;
  private readonly DEFAULT_RATING = 1200;

  calculateNewRating(
    currentRating: number,
    opponentRating: number,
    result: 'smash' | 'pass'
  ): number {
    const expected = this.calculateExpectedScore(currentRating, opponentRating);
    const actual = result === 'smash' ? 1 : 0;
    return Math.round(currentRating + this.K_FACTOR * (actual - expected));
  }

  private calculateExpectedScore(ratingA: number, ratingB: number): number {
    return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  }
}
```

## User Onboarding Flow

### Progressive Invitation System

The onboarding system follows this pattern:
1. **First Prompt**: After 5 plays
2. **Second Prompt**: After 10 plays (if declined first)
3. **Subsequent Prompts**: After 30, 60, 120 plays (exponential backoff)

```typescript
class OnboardingService {
  private readonly PROMPT_INTERVALS = [5, 10, 30, 60, 120];

  shouldShowPrompt(playCount: number, lastPromptAt: number): boolean {
    const nextInterval = this.getNextInterval(lastPromptAt);
    return playCount >= nextInterval;
  }

  private getNextInterval(lastPromptAt: number): number {
    const currentIndex = this.PROMPT_INTERVALS.findIndex(
      interval => interval > lastPromptAt
    );
    return currentIndex === -1 
      ? this.PROMPT_INTERVALS[this.PROMPT_INTERVALS.length - 1]
      : this.PROMPT_INTERVALS[currentIndex];
  }
}
```

## Error Handling

### Client-Side Error Handling

- **Network Failures**: Retry mechanism with exponential backoff
- **Invalid Responses**: Graceful degradation with user feedback
- **Missing Data**: Default states and loading indicators
- **Rate Limiting**: Queue system for rapid interactions

### Server-Side Error Handling

- **Reddit API Failures**: Fallback to cached data or default avatars
- **Database Errors**: Transaction rollback and error logging
- **Invalid Requests**: Proper HTTP status codes and error messages
- **Authentication Issues**: Clear user feedback and retry options

### Error Response Format

```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}
```

## Testing Strategy

### Unit Testing

- **ELO Calculations**: Verify rating changes under various scenarios
- **Onboarding Logic**: Test prompt timing and user state management
- **Data Models**: Validate serialization and validation logic
- **API Endpoints**: Test request/response handling and error cases

### Integration Testing

- **Reddit API Integration**: Mock Reddit responses for consistent testing
- **Database Operations**: Test Redis operations with test database
- **Client-Server Communication**: End-to-end API testing
- **User Flows**: Complete game session testing

### Performance Testing

- **Leaderboard Queries**: Test with large datasets (1000+ users)
- **Concurrent Users**: Simulate multiple simultaneous players
- **Memory Usage**: Monitor Redis memory consumption
- **Response Times**: Ensure sub-200ms API responses

## Security Considerations

### Data Privacy

- **User Consent**: Clear opt-in process for joining the game
- **Data Minimization**: Only store necessary user information
- **Anonymization**: Option to play without joining leaderboard

### Input Validation

- **API Endpoints**: Validate all incoming requests
- **Rate Limiting**: Prevent spam and abuse
- **Authentication**: Leverage Devvit's built-in Reddit authentication

### Data Integrity

- **ELO Manipulation**: Prevent artificial rating inflation
- **Duplicate Ratings**: Ensure users can't rate the same profile multiple times
- **Session Management**: Secure session handling and cleanup

## UI/UX Design System

### Visual Design Philosophy

The game follows a premium, modern aesthetic with:
- **Glassmorphism**: Translucent elements with backdrop blur effects
- **Neumorphism**: Soft, tactile button designs with realistic shadows
- **Micro-interactions**: Smooth animations and hover states
- **Mobile-first**: Touch-friendly interface optimized for Reddit's mobile users

### Typography

- **Primary Font**: Inter (italic style throughout for personality)
- **Font Weights**: 400 (regular), 500 (medium), 600 (semibold)
- **Letter Spacing**: -0.05em for improved readability
- **Text Shadows**: Subtle depth with rgba(0, 0, 0, 0.1) shadows

### Button Design System

Premium button styling with advanced CSS properties:

```css
/* CSS Custom Properties for Dynamic Animations */
@property --angle-1 {
  syntax: "<angle>";
  inherits: false;
  initial-value: -75deg;
}

@property --angle-2 {
  syntax: "<angle>";
  inherits: false;
  initial-value: -45deg;
}

/* Button Base Styles */
.premium-button {
  --border-width: clamp(1px, 0.0625em, 4px);
  background: linear-gradient(-75deg,
    rgba(255, 255, 255, 0.05),
    rgba(255, 255, 255, 0.2),
    rgba(255, 255, 255, 0.05));
  border-radius: 999vw;
  box-shadow: 
    inset 0 0.125em 0.125em rgba(0, 0, 0, 0.05),
    inset 0 -0.125em 0.125em rgba(255, 255, 255, 0.5),
    0 0.25em 0.125em -0.125em rgba(0, 0, 0, 0.2),
    0 0 0.1em 0.25em inset rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(clamp(1px, 0.125em, 4px));
  transition: all 400ms cubic-bezier(0.25, 1, 0.5, 1);
}

.premium-button:hover {
  transform: scale(0.975);
  backdrop-filter: blur(0.01em);
}

.premium-button:active {
  transform: rotate3d(1, 0, 0, 25deg);
}
```

### Color Palette

- **Primary Actions**: 
  - Smash: Linear gradient from #FF6B6B to #FF8E8E (warm, inviting)
  - Pass: Linear gradient from #4ECDC4 to #45B7B8 (cool, neutral)
- **Background**: rgba(215, 215, 215, 1) with dotted grid pattern
- **Text**: rgba(50, 50, 50, 1) for high contrast
- **Accents**: White overlays with varying opacity (0.05-0.5)

### Component Styling Guidelines

#### RatingCard Component
```css
.rating-card {
  background: linear-gradient(135deg, 
    rgba(255, 255, 255, 0.1),
    rgba(255, 255, 255, 0.05));
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 24px;
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}
```

#### Leaderboard Component
```css
.leaderboard {
  background: linear-gradient(145deg,
    rgba(255, 255, 255, 0.15),
    rgba(255, 255, 255, 0.05));
  backdrop-filter: blur(40px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}
```

### Animation System

- **Hover Transitions**: 400ms cubic-bezier(0.25, 1, 0.5, 1)
- **Button Press**: 3D rotation with transform: rotate3d(1, 0, 0, 25deg)
- **Loading States**: Subtle pulse animations
- **Page Transitions**: Smooth fade-in/out effects

### Responsive Design

- **Mobile First**: Base styles for 320px+ screens
- **Tablet**: Enhanced spacing and larger touch targets at 768px+
- **Desktop**: Optimized hover states and larger content at 1024px+
- **Touch Devices**: Disabled hover effects with @media (hover: none)

### Accessibility Features

- **High Contrast**: Minimum 4.5:1 contrast ratio for all text
- **Touch Targets**: Minimum 44px tap targets for mobile
- **Focus States**: Clear keyboard navigation indicators
- **Screen Reader**: Proper ARIA labels and semantic HTML

## Performance Optimizations

### Caching Strategy

- **Leaderboard Caching**: Cache top 50 users for 5 minutes
- **Profile Caching**: Cache Snoovatar images and metadata
- **Session Caching**: Store user sessions in Redis with TTL

### Database Optimization

- **Indexing**: Index on ELO ratings and usernames for fast queries
- **Batch Operations**: Group multiple rating updates
- **Connection Pooling**: Efficient Redis connection management

### Client Optimization

- **Image Preloading**: Preload next 2-3 Snoovatar images
- **Lazy Loading**: Load leaderboard data on demand
- **State Management**: Efficient React state updates and memoization
- **CSS Optimization**: Use CSS custom properties for dynamic animations
- **Bundle Splitting**: Separate chunks for different game views
