# Requirements Document

## Introduction

The Snoovatar Smash or Pass Game is an interactive Reddit game where users rate other users' Snoovatars (Reddit avatars) by choosing "Smash" or "Pass". The game features an ELO-based leaderboard system that ranks users based on community ratings, with progressive user onboarding that encourages participation after initial gameplay.

## Glossary

- **Snoovatar**: Reddit's customizable avatar system for users
- **ELO Rating System**: A method for calculating the relative skill levels of players, adapted here for popularity ratings
- **Game_System**: The core application managing gameplay, ratings, and user interactions
- **Leaderboard_System**: The ranking and display system for user ratings
- **User_Onboarding_System**: The progressive system that invites users to join the game
- **Rating_Card**: A display component showing a Snoovatar with Smash/Pass options
- **Play_Session**: A continuous period of user interaction with rating cards

## Requirements

### Requirement 1

**User Story:** As a Reddit user, I want to rate Snoovatars by choosing "Smash" or "Pass", so that I can participate in a fun community game

#### Acceptance Criteria

1. WHEN a user opens the game, THE Game_System SHALL display a random Snoovatar with username and Smash/Pass buttons
2. WHEN a user clicks "Smash" or "Pass", THE Game_System SHALL record the rating and display the next random Snoovatar
3. THE Game_System SHALL ensure each rating session presents Snoovatars in random order
4. WHEN a user completes a rating, THE Game_System SHALL update the target user's ELO rating based on the choice
5. THE Game_System SHALL prevent users from rating the same Snoovatar multiple times in a single session

### Requirement 2

**User Story:** As a Reddit user, I want to see a leaderboard of the most popular Snoovatars, so that I can see community preferences and rankings

#### Acceptance Criteria

1. THE Leaderboard_System SHALL display users ranked by their ELO ratings in descending order
2. THE Leaderboard_System SHALL show username, Snoovatar image, and current ELO rating for each entry
3. WHEN a user clicks the leaderboard icon, THE Game_System SHALL display the leaderboard view
4. THE Leaderboard_System SHALL update rankings in real-time as new ratings are submitted
5. THE Leaderboard_System SHALL display at least the top 50 users when available

### Requirement 3

**User Story:** As a Reddit user, I want to add my own Snoovatar to the game after playing, so that I can be rated by the community

#### Acceptance Criteria

1. WHEN a user completes 5 ratings, THE User_Onboarding_System SHALL prompt them to join the game with their Snoovatar
2. WHEN a user accepts the invitation, THE Game_System SHALL fetch their Reddit Snoovatar and username
3. WHEN a user declines the invitation, THE User_Onboarding_System SHALL re-prompt after 10 total ratings
4. WHEN a user declines again, THE User_Onboarding_System SHALL re-prompt after 30 total ratings
5. WHEN a user joins, THE Game_System SHALL add their Snoovatar to the pool of available rating cards

### Requirement 4

**User Story:** As a game administrator, I want to initialize the game with 10 Snoovatar profiles, so that users have content to rate immediately

#### Acceptance Criteria

1. THE Game_System SHALL include 10 pre-configured Snoovatar profiles with usernames and images
2. THE Game_System SHALL assign initial ELO ratings of 1200 to all pre-configured profiles
3. THE Game_System SHALL store Snoovatar data including username, image URL, and current ELO rating
4. THE Game_System SHALL ensure pre-configured profiles are immediately available for rating
5. THE Game_System SHALL treat pre-configured profiles identically to user-added profiles in gameplay

### Requirement 5

**User Story:** As a Reddit user, I want the game interface to be intuitive and mobile-friendly, so that I can easily play on any device

#### Acceptance Criteria

1. THE Game_System SHALL display Rating_Cards with clear Snoovatar images and readable usernames
2. THE Game_System SHALL provide easily tappable Smash and Pass buttons on mobile devices
3. THE Game_System SHALL position the leaderboard access icon in a corner for easy access
4. THE Game_System SHALL ensure the interface scales appropriately for different screen sizes
5. THE Game_System SHALL provide visual feedback when buttons are pressed

### Requirement 6

**User Story:** As a Reddit user, I want my ratings to affect the ELO system fairly, so that popular Snoovatars rise in rankings appropriately

#### Acceptance Criteria

1. WHEN a user clicks "Smash", THE Game_System SHALL increase the target user's ELO rating using standard ELO calculation
2. WHEN a user clicks "Pass", THE Game_System SHALL decrease the target user's ELO rating using standard ELO calculation
3. THE Game_System SHALL use a K-factor of 32 for ELO calculations to ensure meaningful rating changes
4. THE Game_System SHALL persist all ELO changes to the database immediately after each rating
5. THE Game_System SHALL ensure ELO calculations account for the rating difference between users when available
