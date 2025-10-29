import {
  GameInitResponse,
  RandomCardResponse,
  RateRequest,
  RateResponse,
  JoinGameResponse,
  LeaderboardResponse,
  ErrorResponse,
} from '../../shared/types/api';

class ApiService {
  private baseUrl = '';

  /**
   * Initialize the game and get user session data
   */
  async initGame(): Promise<GameInitResponse> {
    const response = await this.fetchWithRetry('/api/game/init');
    return this.handleResponse<GameInitResponse>(response);
  }

  /**
   * Get a random card for rating
   */
  async getRandomCard(): Promise<RandomCardResponse> {
    const response = await this.fetchWithRetry('/api/game/card');
    return this.handleResponse<RandomCardResponse>(response);
  }

  /**
   * Submit a rating for a profile
   */
  async rateProfile(targetUserId: string, rating: 'smash' | 'pass'): Promise<RateResponse> {
    const response = await this.fetchWithRetry('/api/game/rate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ targetUserId, rating } as RateRequest),
    });
    return this.handleResponse<RateResponse>(response);
  }

  /**
   * Join the game with user's Snoovatar
   */
  async joinGame(): Promise<JoinGameResponse> {
    const response = await this.fetchWithRetry('/api/game/join', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return this.handleResponse<JoinGameResponse>(response);
  }

  /**
   * Get the leaderboard
   */
  async getLeaderboard(): Promise<LeaderboardResponse> {
    const response = await this.fetchWithRetry('/api/game/leaderboard');
    return this.handleResponse<LeaderboardResponse>(response);
  }

  /**
   * Get current user's Snoovatar URL
   */
  async getUserSnoovatar(): Promise<string> {
    const response = await this.fetchWithRetry('/api/user/snoovatar');
    const result = await this.handleResponse<{ snoovatarUrl: string }>(response);
    return result.snoovatarUrl;
  }



  /**
   * Fetch with retry logic for network failures
   */
  private async fetchWithRetry(
    url: string,
    options?: RequestInit,
    maxRetries: number = 3
  ): Promise<Response> {
    let lastError: Error = new Error('Unknown error');

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(this.baseUrl + url, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
          },
        });

        // If response is ok or it's a client error (4xx), don't retry
        if (response.ok || (response.status >= 400 && response.status < 500)) {
          return response;
        }

        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');

        // Don't retry on the last attempt
        if (attempt === maxRetries) {
          break;
        }

        // Exponential backoff: wait 1s, 2s, 4s
        const delay = Math.pow(2, attempt - 1) * 1000;
        await this.sleep(delay);
      }
    }

    throw new Error(`Failed after ${maxRetries} attempts: ${lastError.message}`);
  }

  /**
   * Handle API response and parse JSON
   */
  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;

      try {
        const errorData = (await response.json()) as ErrorResponse;
        if (errorData.error) {
          errorMessage = errorData.error.message;
        }
      } catch {
        // If we can't parse the error response, use the default message
      }

      throw new Error(errorMessage);
    }

    try {
      return await response.json();
    } catch (error) {
      throw new Error('Failed to parse response JSON');
    }
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Clear user session (for testing)
   */
  async clearSession(): Promise<void> {
    const response = await this.fetchWithRetry('/api/debug/clear-session', {
      method: 'POST',
    });
    await this.handleResponse<{ success: boolean }>(response);
  }

  /**
   * Clear all Redis data (for testing)
   */
  async clearAll(): Promise<void> {
    const response = await this.fetchWithRetry('/api/debug/clear-all', {
      method: 'POST',
    });
    await this.handleResponse<{ success: boolean }>(response);
  }

  /**
   * Reset user session (for testing)
   */
  async resetSession(): Promise<void> {
    const response = await this.fetchWithRetry('/api/debug/reset-session', {
      method: 'POST',
    });
    await this.handleResponse<{ success: boolean }>(response);
  }

  /**
   * Get error message for user display
   */
  getErrorMessage(error: Error): string {
    if (error.message.includes('Failed after')) {
      return 'Network error. Please check your connection and try again.';
    }

    if (error.message.includes('HTTP 404')) {
      return 'Content not found. Please refresh the page.';
    }

    if (error.message.includes('HTTP 500')) {
      return 'Server error. Please try again in a moment.';
    }

    if (error.message.includes('HTTP 401')) {
      return 'Please log in to continue.';
    }

    return error.message || 'Something went wrong. Please try again.';
  }
}

// Export singleton instance
export const apiService = new ApiService();
