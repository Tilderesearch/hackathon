# Implementation Plan

- [x] 1. Set up data models and shared types
  - Create TypeScript interfaces for SnoovatarProfile, GameSession, and ELORating
  - Define API request/response types for all endpoints
  - Set up shared constants for ELO calculations and onboarding intervals
  - _Requirements: 1.3, 2.2, 3.2, 4.3, 6.1_

- [x] 2. Implement ELO rating system and core game logic
- [x] 2.1 Create ELO calculation service
  - Write ELOService class with rating calculation methods
  - Implement expected score calculation using standard ELO formula
  - Add rating change tracking and validation
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 2.2 Create game session management
  - Implement GameSession class for tracking user play counts and state
  - Add methods for managing rated profiles and preventing duplicates
  - Create session persistence logic using Redis
  - _Requirements: 1.5, 3.1, 3.4_

- [x] 2.3 Write unit tests for ELO and session logic
  - Test ELO calculations with various rating scenarios
  - Test session state management and duplicate prevention
  - Verify onboarding prompt timing logic
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 3. Create server API endpoints
- [x] 3.1 Implement game initialization endpoint
  - Create GET /api/game/init endpoint to fetch user state
  - Integrate with Reddit API to get current username
  - Return user profile, play count, and join status
  - _Requirements: 1.1, 3.2, 4.4_

- [x] 3.2 Implement random card selection endpoint
  - Create GET /api/game/card endpoint for fetching random Snoovatars
  - Add logic to exclude already-rated profiles in current session
  - Ensure random distribution across all available profiles
  - _Requirements: 1.1, 1.3, 4.4_

- [x] 3.3 Implement rating submission endpoint
  - Create POST /api/game/rate endpoint for processing Smash/Pass votes
  - Integrate ELO calculation and update user ratings in Redis
  - Update play count and session state
  - _Requirements: 1.2, 1.4, 6.1, 6.2, 6.4_

- [x] 3.4 Implement user join game endpoint
  - Create POST /api/game/join endpoint for adding users to the game
  - Fetch user's Snoovatar from Reddit API
  - Initialize user profile with default ELO rating
  - _Requirements: 3.2, 4.2, 4.5_

- [x] 3.5 Implement leaderboard endpoint
  - Create GET /api/game/leaderboard endpoint for rankings
  - Sort users by ELO rating in descending order
  - Return top 50 users with usernames, avatars, and ratings
  - _Requirements: 2.1, 2.2, 2.4, 2.5_

- [x] 3.6 Write API endpoint tests
  - Test all endpoints with various request scenarios
  - Mock Reddit API responses for consistent testing
  - Verify error handling and response formats
  - _Requirements: 1.1, 1.2, 2.1, 3.2_

- [x] 4. Initialize game with default Snoovatar profiles
- [x] 4.1 Create initial profile data setup
  - Define 10 default Snoovatar profiles with usernames and image URLs
  - Create database initialization script for default profiles
  - Set initial ELO ratings to 1200 for all default profiles
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 4.2 Implement profile seeding logic
  - Add server startup logic to check and seed default profiles
  - Ensure profiles are only created once during app installation
  - Create Redis keys and data structure for profile storage
  - _Requirements: 4.1, 4.3, 4.4, 4.5_

- [x] 5. Build React client components
- [x] 5.1 Create RatingCard component
  - Build component to display Snoovatar image and username
  - Add premium Smash and Pass buttons with glassmorphism styling
  - Implement 3D button animations and hover effects
  - Add loading states with smooth transitions
  - Style component with backdrop blur and gradient backgrounds
  - Use Inter font in italics for all text elements
  - _Requirements: 1.1, 1.2, 5.1, 5.2, 5.4, 5.5_

- [x] 5.2 Create Leaderboard component
  - Build leaderboard display with glassmorphism styling
  - Show Snoovatar images, usernames, and ELO ratings with premium typography
  - Add animated close button with 3D effects
  - Implement modal overlay with backdrop blur
  - Use Inter italic font for consistent typography
  - Add smooth entry/exit animations
  - _Requirements: 2.1, 2.2, 2.3, 5.4_

- [x] 5.3 Create UserOnboarding component
  - Build invitation modal with premium glassmorphism design
  - Add accept/decline buttons with 3D hover animations
  - Implement progressive prompting with smooth transitions
  - Style modal with backdrop blur and gradient backgrounds
  - Use Inter italic font for engaging copy
  - Add micro-interactions for better user experience
  - _Requirements: 3.1, 3.3, 3.4, 5.4_

- [x] 5.4 Create GameContainer main component
  - Build main game orchestrator component
  - Integrate all child components and manage game state
  - Add leaderboard icon in corner for easy access
  - Implement game flow logic and API integration
  - _Requirements: 1.1, 1.3, 2.3, 5.3_

- [x] 5.5 Write component tests
  - Test component rendering and user interactions
  - Mock API calls and test state management
  - Verify responsive design behavior
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 6. Implement client-server integration
- [x] 6.1 Create API service layer
  - Build client-side API service for all server endpoints
  - Add error handling and retry logic for network failures
  - Implement request/response type safety
  - _Requirements: 1.2, 1.4, 2.4, 3.2_

- [x] 6.2 Integrate game flow with API calls
  - Connect RatingCard component to rating submission API
  - Integrate leaderboard component with leaderboard API
  - Connect onboarding component to join game API
  - Add loading states and error handling throughout
  - _Requirements: 1.2, 1.4, 2.3, 2.4, 3.2_

- [x] 6.3 Implement user session management
  - Track user play count and onboarding state
  - Manage session persistence across page reloads
  - Handle user authentication state changes
  - _Requirements: 3.1, 3.3, 3.4, 3.5_

- [x] 6.4 Write integration tests
  - Test complete user flows from client to server
  - Verify data persistence and state management
  - Test error scenarios and recovery
  - _Requirements: 1.1, 1.2, 2.1, 3.1_

- [x] 7. Polish UI and add final features
- [x] 7.1 Implement premium UI design system
  - Create CSS custom properties for dynamic button animations
  - Implement glassmorphism and neumorphism design elements
  - Add Inter font with italic styling throughout the application
  - Create premium button components with 3D hover effects and shadows
  - Implement responsive design with mobile-first approach
  - Add dotted grid background pattern and color palette
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 7.2 Add leaderboard icon and positioning
  - Position leaderboard access icon in corner
  - Ensure icon is easily accessible on mobile devices
  - Add hover and active states for better UX
  - _Requirements: 2.3, 5.3_

- [x] 7.3 Implement error handling and user feedback
  - Add user-friendly error messages for API failures
  - Implement retry mechanisms for failed requests
  - Add success feedback for user actions
  - _Requirements: 1.2, 1.4, 2.4, 3.2_

- [x] 7.4 Add performance optimizations
  - Implement image preloading for smoother experience
  - Add caching for leaderboard data
  - Optimize component re-renders and state updates
  - _Requirements: 1.3, 2.4_
