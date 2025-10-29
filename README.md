# Snoovatar Smash or Pass

A competitive Snoovatar rating game for Reddit that combines the viral "Smash or Pass" format with sophisticated ELO rankings. Rate community avatars and climb the leaderboard in this engaging social game built for Reddit's platform.

## What is Snoovatar Smash or Pass?

**Snoovatar Smash or Pass** is an interactive Reddit game where players rate Snoovatars (Reddit's customizable avatars) in a "Smash or Pass" style voting system. Each vote affects both the rated avatar's ELO score and contributes to a competitive leaderboard, creating a dynamic social experience that combines casual gaming with competitive ranking.

The game features a curated collection of 45 diverse Snoovatar profiles representing real Reddit communities, countries, AI personalities, and themed subreddits. Players can join the competition by adding their own Snoovatar to the mix, allowing the community to rate them while they climb the rankings.

## What Makes This Game Innovative

### **Chess-Style ELO Rating System**

Unlike simple voting systems, every "Smash" or "Pass" vote uses a sophisticated ELO algorithm (K-factor 32, range 800-2400) that considers the relative ratings of both profiles. This creates meaningful, balanced competition where upsets matter more than expected outcomes.

### **Intelligent Preloading Technology**

The game features a custom-built preloading service that loads 3-5 Snoovatar profiles in advance, ensuring instant transitions between cards. No loading screens between votes means uninterrupted gameplay flow.

### **Premium Glassmorphism UI**

Built with modern web technologies featuring:

- **Instrument Serif italic typography** throughout for elegant, consistent branding
- **Advanced glassmorphism effects** with backdrop blur and transparency
- **Corner-positioned action buttons** with distinct green (Smash) and red (Pass) color coding
- **3D button animations** with hardware acceleration for smooth 60fps interactions
- **Mobile-first responsive design** optimized for Reddit's mobile-heavy user base

### **Progressive Onboarding System**

Smart invitation prompts appear at strategic intervals (5, 10, 30, 60+ ratings) encouraging players to join with their own Snoovatar. The system uses exponential backoff to avoid spam while maximizing conversion.

### **Diverse Representative Content**

45 carefully curated default profiles including:

- **10 themed subreddits** (r/wallstreetbets, r/Music, r/fashion, etc.)
- **24 country representations** (USA, Canada, Japan, Ukraine, etc.)
- **9 AI personalities** (ChatGPT, Claude, Gemini, Kiro, etc.)
- **2 special collections** (LGBT pride variants)

### **Real-Time Competition**

- **Live leaderboard** showing top 10 players with comprehensive stats
- **Instant ELO updates** with visual feedback showing rating changes
- **Personal statistics** tracking smash rate, total ratings, and current rank
- **Session management** preventing duplicate ratings while allowing profile cycling

## How to Play: Step-by-Step Guide

### **Getting Started**

1. **Launch the Game**

   - Find a "Snoovatar Smash or Pass" post on Reddit
   - Click the "LAUNCH APP" button to open the game in full-screen mode
   - The game loads instantly with your first Snoovatar to rate

2. **Understanding the Interface**
   - **Large Snoovatar image** dominates the center of the screen in a circular frame with gradient border
   - **Clickable username** below the image (underlined, links to their Reddit profile)
   - **Green "Smash" button** in the bottom-left corner with glassmorphism styling
   - **Red "Pass" button** in the bottom-right corner with glassmorphism styling
   - **Leaderboard icon** in the top-right corner opens the rankings
   - **Rating counter** in the top-right shows your total votes given

### **Rating Snoovatars**

3. **Make Your Choice**

   - **Smash (Green)**: Vote positively - increases the Snoovatar's ELO rating
   - **Pass (Red)**: Vote negatively - decreases the Snoovatar's ELO rating
   - Click either button or tap on mobile devices

4. **View Results**

   - After voting, see the **immediate impact** of your choice
   - **"Smashed!" or "Passed!"** confirmation appears with the same Snoovatar
   - **ELO change** is displayed (e.g., "+16" or "-12") showing the rating impact
   - **Revealed statistics** show the profile's smash count, pass count, and total ratings
   - **Username remains clickable** to visit their Reddit profile

5. **Continue Playing**
   - Click **"NEXT"** to continue to the next Snoovatar
   - **Instant loading** thanks to intelligent preloading service
   - **No duplicate ratings** within recent history (last 3 profiles)
   - **Automatic session reset** when you've rated most available profiles

### **Competitive Features**

6. **Check the Leaderboard**

   - Click the **leaderboard icon** in the top-right corner
   - View **top 10 players** ranked by ELO rating with trophy icons for top 3
   - See **comprehensive stats**: ELO score, total ratings, smash rate percentage
   - **Your rank** is highlighted with a blue background if you've joined the game
   - **Current user rank** shown separately if outside top 10

7. **Join the Competition**
   - After rating **5, 10, 30, or 60+ Snoovatars**, you'll receive invitation prompts
   - Click **"🎯 Join the Game"** to add your Snoovatar to the competition
   - Your **Reddit avatar** is automatically fetched and added
   - **Start competing** for ELO points as others rate your Snoovatar
   - **Track your progress** on the leaderboard

### **Advanced Gameplay**

8. **Strategic Considerations**

   - **ELO changes vary** based on relative ratings (upsets matter more)
   - **Rating frequency** affects onboarding prompt timing
   - **Profile diversity** ensures varied content across sessions
   - **Session persistence** remembers your progress across page reloads

9. **Social Features**
   - **Click usernames** to visit Reddit profiles and discover communities
   - **Share your rank** and compete with friends
   - **Discover new subreddits** through themed Snoovatar profiles
   - **Engage with Reddit communities** represented in the game

### **Mobile Experience**

10. **Mobile Optimization**
    - **Touch-optimized buttons** with proper sizing for mobile interaction
    - **Responsive glassmorphism design** adapts to all screen sizes
    - **Smooth 60fps animations** maintained on mobile devices
    - **Accessible navigation** with proper touch targets and focus states

The game is designed for **quick, engaging sessions** where you can rate a few Snoovatars in minutes or dive deep into competitive ranking over longer periods. The combination of instant feedback, competitive elements, and beautiful UI creates an addictive social gaming experience perfect for Reddit's community-driven platform.

## Architecture

```mermaid
graph TB
    subgraph "Client (React + TypeScript)"
        A[GameContainer] --> B[RatingCard]
        A --> C[Leaderboard]
        A --> D[UserOnboarding]
        B --> E[AssetService]
        B --> F[PreloadingService]
    end

    subgraph "Server (Express + Redis)"
        G[API Routes] --> H[ELO Service]
        G --> I[Session Service]
        G --> J[Redis Store]
    end

    subgraph "Devvit Platform"
        K[Reddit Integration] --> L[Asset Serving]
        K --> M[Authentication]
    end

    A <--> G
    E --> L
    H --> J
    I --> J

    style A fill:#61dafb
    style G fill:#68d391
    style K fill:#ff6b35
```

## Features

### Core Gameplay

- **ELO Rating System**: Chess-style algorithm (K-factor 32, range 800-2400)
- **Instant Feedback**: Real-time rating changes and statistics
- **Smart Preloading**: 3-5 profiles loaded ahead for seamless transitions
- **Anti-Spam**: Prevents duplicate ratings with session management

### Competition

- **Live Leaderboard**: Top 10 rankings with comprehensive stats
- **Progressive Onboarding**: Strategic prompts at 5, 10, 30, 60+ ratings
- **Personal Stats**: Track your rank, smash rate, and voting history

### Design

- **Glassmorphism UI**: Backdrop blur, transparency, premium shadows
- **Mobile-First**: Optimized for Reddit's mobile-heavy user base
- **Corner Buttons**: Intuitive Smash (green) and Pass (red) positioning
- **Hardware Acceleration**: Smooth 60fps animations

### Content

- **45 Default Profiles**: Diverse representation including:
  - 10 themed subreddits (wallstreetbets, Music, fashion, etc.)
  - 24 countries (USA, Canada, Japan, Ukraine, etc.)
  - 9 AI personalities (ChatGPT, Claude, Gemini, etc.)
  - 2 special collections (LGBT pride variants)

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Express, Redis (via Devvit)
- **Platform**: Reddit Devvit with webview integration
- **Testing**: Vitest, React Testing Library
- **Build**: Automated asset copying, optimized bundles

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Deploy to Reddit
npm run deploy

# Publish for review
npm run launch

# Run tests
npm test
```

## Project Structure

```
src/
├── client/                 # React frontend
│   ├── components/         # UI components
│   ├── services/          # API & asset services
│   └── __tests__/         # Component tests
├── server/                # Express backend
│   ├── services/          # Business logic
│   └── __tests__/         # API tests
├── shared/                # Shared types
└── assets/               # Snoovatar images (45 files)
```

## Key Components

- **GameContainer**: Main game orchestrator with state management
- **RatingCard**: Glassmorphism card with large Snoovatar display
- **Leaderboard**: Real-time rankings modal with detailed stats
- **ELOService**: Chess-style rating calculations
- **PreloadingService**: Intelligent background loading
- **AssetService**: Centralized asset URL resolution with fallbacks

## How to Play

1. **Launch**: Click "SMASH OR PASS" button on Reddit post
2. **Rate**: Choose Smash (❤️) or Pass (👋) on Snoovatars
3. **Compete**: Join with your Snoovatar after 5+ ratings
4. **Climb**: Rise through ELO rankings on the leaderboard
5. **Discover**: Click usernames to visit Reddit profiles
