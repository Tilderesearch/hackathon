import { SnoovatarProfile } from '../../shared/types/api';
import { apiService } from './apiService';
import { AssetService } from './assetService';

interface PreloadedProfile extends SnoovatarProfile {
  imagePreloaded: boolean;
}

class ProfilePreloader {
  private preloadQueue: PreloadedProfile[] = [];
  private currentIndex = 0;
  private readonly PRELOAD_COUNT = 3;
  private readonly CLEANUP_THRESHOLD = 7;
  private isPreloading = false;

  async initializePreloading(): Promise<SnoovatarProfile | null> {
    try {
      // Get first profile immediately for fast startup
      const firstCardData = await apiService.getRandomCard();
      const firstProfile = firstCardData.profile;

      // Start preloading more profiles in background (don't wait)
      this.startBackgroundPreloading();

      return firstProfile;
    } catch (error) {
      console.error('Failed to initialize preloading:', error);
      return null;
    }
  }

  private startBackgroundPreloading(): void {
    // Run in background without blocking
    setTimeout(async () => {
      try {
        // Load initial batch in parallel
        const initialProfiles = await this.fetchMultipleProfilesParallel(4);
        this.preloadQueue = initialProfiles.map((profile) => ({
          ...profile,
          imagePreloaded: false,
        }));

        // Start preloading images in background (don't wait)
        this.preloadImages(this.preloadQueue.slice(0, this.PRELOAD_COUNT));
      } catch (error) {
        console.warn('Background preloading failed:', error);
      }
    }, 0);
  }

  async getNextProfile(): Promise<SnoovatarProfile | null> {
    // Check if we need to load more profiles
    if (this.currentIndex >= this.preloadQueue.length - 2) {
      // Start loading more profiles in background (don't wait)
      this.loadMoreProfiles();
    }

    if (this.currentIndex >= this.preloadQueue.length) {
      // If we're out of profiles, try to get one directly
      try {
        const cardData = await apiService.getRandomCard();
        return cardData.profile;
      } catch (error) {
        console.error('Failed to get fallback profile:', error);
        return null;
      }
    }

    const profile = this.preloadQueue[this.currentIndex];
    if (!profile) {
      return null;
    }

    this.currentIndex++;

    // Trigger preloading of next batch immediately (don't wait)
    this.preloadNextBatch();

    // Cleanup old profiles if queue is getting too large
    this.cleanup();

    return profile;
  }

  private async fetchMultipleProfilesParallel(count: number): Promise<SnoovatarProfile[]> {
    // Make all API calls in parallel for much faster loading
    const profilePromises = Array.from({ length: count }, async () => {
      try {
        const cardData = await apiService.getRandomCard();
        return cardData.profile;
      } catch (error) {
        console.warn('Failed to fetch profile:', error);
        return null;
      }
    });

    const results = await Promise.allSettled(profilePromises);

    // Filter out failed requests and null results
    return results
      .filter(
        (result): result is PromiseFulfilledResult<SnoovatarProfile> =>
          result.status === 'fulfilled' && result.value !== null
      )
      .map((result) => result.value);
  }

  private async loadMoreProfiles(): Promise<void> {
    if (this.isPreloading) return;

    // Run in background without blocking
    setTimeout(async () => {
      if (this.isPreloading) return;

      try {
        this.isPreloading = true;
        const newProfiles = await this.fetchMultipleProfilesParallel(3);
        const preloadedProfiles = newProfiles.map((profile) => ({
          ...profile,
          imagePreloaded: false,
        }));

        this.preloadQueue.push(...preloadedProfiles);

        // Start preloading images for new profiles (don't wait)
        this.preloadImages(preloadedProfiles);
      } catch (error) {
        console.error('Failed to load more profiles:', error);
      } finally {
        this.isPreloading = false;
      }
    }, 0);
  }

  private preloadNextBatch(): void {
    // Don't block the main thread - run immediately in background
    setTimeout(async () => {
      const startIndex = this.currentIndex;
      const endIndex = Math.min(startIndex + this.PRELOAD_COUNT, this.preloadQueue.length);
      const profilesToPreload = this.preloadQueue.slice(startIndex, endIndex);

      await this.preloadImages(profilesToPreload);
    }, 0); // Run immediately
  }

  private async preloadImages(profiles: PreloadedProfile[]): Promise<void> {
    // Don't wait for image preloading - run in background
    const imagePromises = profiles
      .filter((profile) => !profile.imagePreloaded)
      .map(async (profile) => {
        try {
          await this.preloadImage(AssetService.resolveAssetUrl(profile.snoovatarUrl));
          profile.imagePreloaded = true;
        } catch (error) {
          console.warn(`Failed to preload image for ${profile.username}:`, error);
          // Don't try fallback for preloading - just mark as failed
          // The actual image component will handle fallbacks
        }
      });

    // Use Promise.allSettled and don't await - let it run in background
    Promise.allSettled(imagePromises).catch((error) => {
      console.warn('Image preloading completed with some failures:', error);
    });
  }

  private preloadImage(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();

      // Set a timeout to avoid hanging on slow images
      const timeout = setTimeout(() => {
        reject(new Error(`Image preload timeout: ${url}`));
      }, 5000); // 5 second timeout

      img.onload = () => {
        clearTimeout(timeout);
        resolve();
      };

      img.onerror = () => {
        clearTimeout(timeout);
        reject(new Error(`Failed to load image: ${url}`));
      };

      img.src = url;
    });
  }

  private cleanup(): void {
    // Remove processed profiles from queue if it's getting too large
    if (this.preloadQueue.length > this.CLEANUP_THRESHOLD && this.currentIndex > 2) {
      const keepFromIndex = Math.max(0, this.currentIndex - 1);
      this.preloadQueue = this.preloadQueue.slice(keepFromIndex);
      this.currentIndex = Math.min(this.currentIndex, 1);
    }
  }

  // Method to get current queue status (for debugging)
  getQueueStatus() {
    return {
      queueLength: this.preloadQueue.length,
      currentIndex: this.currentIndex,
      preloadedCount: this.preloadQueue.filter((p) => p.imagePreloaded).length,
    };
  }
}

// Export singleton instance
export const preloadingService = new ProfilePreloader();
