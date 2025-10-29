# Design Document

## Overview

The UI Enhancement Feature transforms the Snoovatar Smash Pass game interface with modern design improvements including icon-based navigation, enhanced typography using Instrument Serif italic, repositioned action buttons with color-coded corners, sophisticated shadow effects, and intelligent preloading for seamless user experience.

## Architecture

### Enhanced Component Structure

```
┌─────────────────────────────────────────────────────────────┐
│                    GameContainer                            │
│  ┌─────────────────┐                 ┌─────────────────┐   │
│  │ Leaderboard     │                 │ Preloading      │   │
│  │ Icon Button     │                 │ Service         │   │
│  │ (Trophy/Chart)  │                 │ (3-5 profiles)  │   │
│  └─────────────────┘                 └─────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Enhanced Rating Card                   │   │
│  │  ┌─────────────────────────────────────────────┐   │   │
│  │  │         Black Border Shadow                 │   │   │
│  │  │  ┌─────────────────────────────────────┐   │   │   │
│  │  │  │        Snoovatar Image             │   │   │   │
│  │  │  └─────────────────────────────────────┘   │   │   │
│  │  │  ┌─────────────────────────────────────┐   │   │   │
│  │  │  │    Enhanced Username Button        │   │   │   │
│  │  │  │    (Instrument Serif Italic)       │   │   │   │
│  │  │  └─────────────────────────────────────┘   │   │   │
│  │  │                                             │   │   │
│  │  │  ┌─────────────┐     ┌─────────────┐       │   │   │
│  │  │  │ SMASH       │     │        PASS │       │   │   │
│  │  │  │ (Green)     │     │       (Red) │       │   │   │
│  │  │  │ Top-Left    │     │  Top-Right  │       │   │   │
│  │  │  └─────────────┘     └─────────────┘       │   │   │
│  │  └─────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Components and Interfaces

### Enhanced Leaderboard Button

#### Design Specifications
```typescript
interface LeaderboardButtonProps {
  onClick: () => void;
  className?: string;
}

interface LeaderboardButtonDesign {
  shape: 'squircle'; // Rounded square with smooth curves
  size: 'large'; // 56px x 56px minimum
  icon: 'trophy' | 'chart-bar' | 'crown';
  colors: {
    background: 'purple-500';
    hover: 'purple-600';
    text: 'white';
  };
  position: 'top-right' | 'top-left';
}
```

#### Icon Selection
- **Primary**: Trophy icon (🏆) for leaderboard concept
- **Alternative**: Bar chart icon for rankings visualization
- **Fallback**: Crown icon for top players concept

### Enhanced Typography System

#### Font Configuration
```typescript
interface TypographyConfig {
  fontFamily: 'Instrument Serif';
  fontStyle: 'italic';
  weights: {
    regular: 400;
    medium: 500;
    semibold: 600;
  };
  letterSpacing: '-0.025em';
  lineHeight: {
    tight: 1.2;
    normal: 1.5;
    relaxed: 1.75;
  };
}
```

#### Font Loading Strategy
```css
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital,wght@1,400;1,500;1,600&display=swap');

/* Font Display Optimization */
.font-instrument-serif {
  font-family: 'Instrument Serif', serif;
  font-style: italic;
  font-display: swap; /* Ensures text remains visible during font load */
}
```

### Enhanced Rating Card Design

#### Shadow System
```css
.enhanced-rating-card {
  /* Existing glassmorphism */
  background: linear-gradient(135deg, 
    rgba(255, 255, 255, 0.1),
    rgba(255, 255, 255, 0.05));
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 24px;
  
  /* New black border shadow */
  box-shadow: 
    /* Existing inner shadows */
    0 8px 32px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.2),
    /* New black border shadow */
    0 0 0 2px rgba(0, 0, 0, 0.8),
    0 4px 12px rgba(0, 0, 0, 0.3);
}
```

### Repositioned Action Buttons

#### Button Layout System
```typescript
interface ActionButtonLayout {
  smashButton: {
    position: 'absolute';
    top: '16px';
    left: '16px';
    colors: {
      background: 'linear-gradient(135deg, #10B981, #059669)';
      hover: 'linear-gradient(135deg, #059669, #047857)';
      text: 'white';
    };
    size: {
      width: '120px';
      height: '48px';
      borderRadius: '24px';
    };
  };
  passButton: {
    position: 'absolute';
    top: '16px';
    right: '16px';
    colors: {
      background: 'linear-gradient(135deg, #EF4444, #DC2626)';
      hover: 'linear-gradient(135deg, #DC2626, #B91C1C)';
      text: 'white';
    };
    size: {
      width: '120px';
      height: '48px';
      borderRadius: '24px';
    };
  };
}
```

#### Button Styling
```css
.corner-button {
  position: absolute;
  padding: 12px 24px;
  border-radius: 24px;
  font-family: 'Instrument Serif', serif;
  font-style: italic;
  font-weight: 500;
  font-size: 16px;
  transition: all 0.3s cubic-bezier(0.25, 1, 0.5, 1);
  box-shadow: 
    0 4px 12px rgba(0, 0, 0, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.smash-button-corner {
  top: 16px;
  left: 16px;
  background: linear-gradient(135deg, #10B981, #059669);
}

.smash-button-corner:hover {
  background: linear-gradient(135deg, #059669, #047857);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}

.pass-button-corner {
  top: 16px;
  right: 16px;
  background: linear-gradient(135deg, #EF4444, #DC2626);
}

.pass-button-corner:hover {
  background: linear-gradient(135deg, #DC2626, #B91C1C);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}
```

### Enhanced Username Button

#### Design Specifications
```css
.enhanced-username-button {
  font-family: 'Instrument Serif', serif;
  font-style: italic;
  font-weight: 500;
  font-size: clamp(1.25rem, 4vw, 1.75rem);
  padding: 12px 24px;
  border-radius: 16px;
  background: linear-gradient(135deg, 
    rgba(255, 255, 255, 0.1),
    rgba(255, 255, 255, 0.05));
  border: 1px solid rgba(0, 0, 0, 0.1);
  color: #374151;
  transition: all 0.3s cubic-bezier(0.25, 1, 0.5, 1);
  box-shadow: 
    0 2px 8px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.enhanced-username-button:hover {
  transform: translateY(-1px) scale(1.02);
  background: linear-gradient(135deg, 
    rgba(255, 255, 255, 0.15),
    rgba(255, 255, 255, 0.08));
  box-shadow: 
    0 4px 12px rgba(0, 0, 0, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
  color: #1F2937;
}
```

## Preloading System Design

### Preloading Architecture

```typescript
interface PreloadingService {
  preloadQueue: SnoovatarProfile[];
  currentIndex: number;
  preloadCount: 3; // Number of profiles to preload ahead
  
  methods: {
    initializePreloading(): Promise<void>;
    preloadNextProfiles(): Promise<void>;
    getNextProfile(): SnoovatarProfile | null;
    preloadImages(profiles: SnoovatarProfile[]): Promise<void>;
  };
}
```

### Implementation Strategy

#### 1. Profile Queue Management
```typescript
class ProfilePreloader {
  private preloadQueue: SnoovatarProfile[] = [];
  private currentIndex = 0;
  private readonly PRELOAD_COUNT = 3;
  
  async initializePreloading() {
    // Load initial batch of profiles
    const initialProfiles = await this.fetchProfiles(5);
    this.preloadQueue = initialProfiles;
    
    // Preload images for first 3 profiles
    await this.preloadImages(initialProfiles.slice(0, this.PRELOAD_COUNT));
  }
  
  async getNextProfile(): Promise<SnoovatarProfile | null> {
    if (this.currentIndex >= this.preloadQueue.length) {
      // Load more profiles if queue is empty
      await this.loadMoreProfiles();
    }
    
    const profile = this.preloadQueue[this.currentIndex];
    this.currentIndex++;
    
    // Trigger preloading of next batch
    this.preloadNextBatch();
    
    return profile;
  }
  
  private async preloadImages(profiles: SnoovatarProfile[]) {
    const imagePromises = profiles.map(profile => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = resolve;
        img.onerror = reject;
        img.src = profile.snoovatarUrl;
      });
    });
    
    // Use Promise.allSettled to handle failed image loads gracefully
    await Promise.allSettled(imagePromises);
  }
}
```

#### 2. Memory Management
```typescript
interface MemoryManagement {
  maxQueueSize: 10; // Limit queue size to prevent memory issues
  cleanupThreshold: 7; // Clean up when queue exceeds this size
  
  cleanup(): void {
    // Remove processed profiles from queue
    if (this.preloadQueue.length > this.cleanupThreshold) {
      this.preloadQueue = this.preloadQueue.slice(this.currentIndex);
      this.currentIndex = 0;
    }
  };
}
```

### Loading State Management

```typescript
interface LoadingStates {
  initial: boolean; // First load of the game
  preloading: boolean; // Background preloading
  transition: boolean; // Between cards (should be instant with preloading)
}

// Loading should only show during initial game load
const LoadingIndicator = ({ loading }: { loading: boolean }) => {
  if (!loading) return null;
  
  return (
    <div className="absolute inset-0 bg-white bg-opacity-50 rounded-3xl flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
    </div>
  );
};
```

## Icon System Design

### Icon Selection and Implementation

#### Leaderboard Icon Options
```typescript
// Option 1: Trophy Icon (Recommended)
const TrophyIcon = () => (
  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
    <path d="M5.166 2C4.522 2 4 2.522 4 3.166v1.668C4 6.478 5.522 8 7.166 8h1.668C10.478 8 12 6.478 12 4.834V3.166C12 2.522 11.478 2 10.834 2H5.166zM14 3.166C14 2.522 14.522 2 15.166 2h4.668C20.478 2 21 2.522 21 3.166v1.668C21 6.478 19.478 8 17.834 8h-1.668C14.522 8 14 6.478 14 4.834V3.166zM7.166 10C5.522 10 4 11.522 4 13.166v4.668C4 19.478 5.522 21 7.166 21h1.668C10.478 21 12 19.478 12 17.834v-4.668C12 11.522 10.478 10 8.834 10H7.166zM15.166 10C14.522 10 14 10.522 14 11.166v6.668C14 19.478 15.522 21 17.166 21h1.668C20.478 21 22 19.478 22 17.834v-6.668C22 10.522 21.478 10 20.834 10h-5.668z"/>
  </svg>
);

// Option 2: Chart Bar Icon
const ChartBarIcon = () => (
  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
    <path d="M3 13h2v8H3v-8zM7 9h2v12H7V9zM11 5h2v16h-2V5zM15 1h2v20h-2V1zM19 9h2v12h-2V9z"/>
  </svg>
);
```

#### Button Implementation
```typescript
const LeaderboardButton = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    className="fixed top-4 right-4 w-14 h-14 bg-purple-500 hover:bg-purple-600 text-white rounded-2xl transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center z-10"
    aria-label="View leaderboard"
  >
    <TrophyIcon />
  </button>
);
```

## Performance Optimizations

### CSS Optimizations

#### GPU Acceleration
```css
.enhanced-rating-card {
  /* Force GPU acceleration for smooth animations */
  transform: translateZ(0);
  will-change: transform, box-shadow;
}

.corner-button {
  /* Optimize button animations */
  transform: translateZ(0);
  will-change: transform, background;
}
```

#### Font Loading Optimization
```css
/* Preload critical fonts */
@font-face {
  font-family: 'Instrument Serif';
  font-style: italic;
  font-weight: 400;
  font-display: swap;
  src: url('https://fonts.gstatic.com/s/instrumentserif/v1/...') format('woff2');
}

/* Fallback font stack */
.font-instrument-serif {
  font-family: 'Instrument Serif', 'Times New Roman', serif;
  font-style: italic;
}
```

### JavaScript Optimizations

#### Debounced Preloading
```typescript
const debouncedPreload = debounce(async () => {
  await preloadingService.preloadNextBatch();
}, 100);

// Trigger preloading after user interaction
const handleRating = (rating: 'smash' | 'pass') => {
  onRate(rating);
  debouncedPreload();
};
```

## Responsive Design Enhancements

### Mobile-First Approach

```css
/* Base styles for mobile */
.enhanced-rating-card {
  padding: 1rem;
  margin: 1rem;
}

.corner-button {
  width: 100px;
  height: 40px;
  font-size: 14px;
  top: 12px;
}

.corner-button.smash-button-corner {
  left: 12px;
}

.corner-button.pass-button-corner {
  right: 12px;
}

/* Tablet and up */
@media (min-width: 768px) {
  .enhanced-rating-card {
    padding: 2rem;
    margin: 2rem;
  }
  
  .corner-button {
    width: 120px;
    height: 48px;
    font-size: 16px;
    top: 16px;
  }
  
  .corner-button.smash-button-corner {
    left: 16px;
  }
  
  .corner-button.pass-button-corner {
    right: 16px;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .enhanced-username-button {
    font-size: 1.75rem;
    padding: 16px 32px;
  }
}
```

## Accessibility Enhancements

### Screen Reader Support
```typescript
const EnhancedRatingCard = ({ profile, onRate, loading }: RatingCardProps) => (
  <div 
    className="enhanced-rating-card"
    role="main"
    aria-label={`Rate ${profile.username}'s Snoovatar`}
  >
    <img
      src={profile.snoovatarUrl}
      alt={`${profile.username}'s Snoovatar`}
      role="img"
    />
    
    <button
      className="enhanced-username-button"
      onClick={handleUsernameClick}
      aria-label={`View ${profile.username}'s Reddit profile`}
    >
      u/{profile.username}
    </button>
    
    <button
      className="corner-button smash-button-corner"
      onClick={() => onRate('smash')}
      aria-label={`Rate ${profile.username} as Smash`}
      disabled={loading}
    >
      Smash
    </button>
    
    <button
      className="corner-button pass-button-corner"
      onClick={() => onRate('pass')}
      aria-label={`Rate ${profile.username} as Pass`}
      disabled={loading}
    >
      Pass
    </button>
  </div>
);
```

### Keyboard Navigation
```css
.corner-button:focus,
.enhanced-username-button:focus,
.leaderboard-button:focus {
  outline: 2px solid #3B82F6;
  outline-offset: 2px;
}
```

## Error Handling and Fallbacks

### Font Loading Fallbacks
```typescript
// Detect if custom font loaded successfully
const checkFontLoaded = () => {
  if (document.fonts && document.fonts.check) {
    return document.fonts.check('1em "Instrument Serif"');
  }
  return false;
};

// Apply fallback styling if font fails to load
useEffect(() => {
  const timer = setTimeout(() => {
    if (!checkFontLoaded()) {
      document.body.classList.add('font-fallback');
    }
  }, 3000);
  
  return () => clearTimeout(timer);
}, []);
```

### Image Preloading Error Handling
```typescript
const preloadImageWithFallback = async (url: string, fallbackUrl: string) => {
  try {
    await preloadImage(url);
    return url;
  } catch (error) {
    console.warn(`Failed to preload image: ${url}, using fallback`);
    await preloadImage(fallbackUrl);
    return fallbackUrl;
  }
};
```

## Testing Strategy

### Visual Regression Testing
- Test button positioning across different screen sizes
- Verify shadow effects render correctly
- Ensure font loading doesn't cause layout shifts

### Performance Testing
- Measure preloading impact on initial load time
- Test memory usage with extended gameplay sessions
- Verify smooth animations on lower-end devices

### Accessibility Testing
- Screen reader compatibility
- Keyboard navigation flow
- Color contrast ratios for new button colors

### Cross-Browser Testing
- Font rendering consistency
- CSS backdrop-filter support
- Shadow effect compatibility
