import { ELO_CONSTANTS } from '../../shared/constants';
import { RatingChange } from '../../shared/types/api';

export class ELOService {
  private readonly K_FACTOR = ELO_CONSTANTS.K_FACTOR;
  private readonly DEFAULT_RATING = ELO_CONSTANTS.DEFAULT_RATING;
  private readonly MIN_RATING = ELO_CONSTANTS.MIN_RATING;
  private readonly MAX_RATING = ELO_CONSTANTS.MAX_RATING;

  /**
   * Calculate new ELO rating based on current rating, opponent rating, and result
   * @param currentRating - Current ELO rating of the rated user
   * @param opponentRating - ELO rating of the rater (default 1200 for anonymous)
   * @param result - 'smash' for win (1), 'pass' for loss (0)
   * @returns New ELO rating
   */
  calculateNewRating(
    currentRating: number,
    opponentRating: number,
    result: 'smash' | 'pass'
  ): number {
    const expected = this.calculateExpectedScore(currentRating, opponentRating);
    const actual = result === 'smash' ? 1 : 0;
    const newRating = currentRating + this.K_FACTOR * (actual - expected);
    
    // Clamp rating within bounds
    return Math.round(Math.max(this.MIN_RATING, Math.min(this.MAX_RATING, newRating)));
  }

  /**
   * Calculate expected score using ELO formula
   * @param ratingA - Rating of player A
   * @param ratingB - Rating of player B
   * @returns Expected score (0-1)
   */
  private calculateExpectedScore(ratingA: number, ratingB: number): number {
    return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  }

  /**
   * Create a rating change record
   * @param oldRating - Previous rating
   * @param newRating - New rating
   * @param opponentRating - Opponent's rating
   * @param result - Result of the match
   * @returns RatingChange object
   */
  createRatingChange(
    oldRating: number,
    newRating: number,
    opponentRating: number,
    result: 'smash' | 'pass'
  ): RatingChange {
    return {
      timestamp: new Date().toISOString(),
      oldRating,
      newRating,
      opponentRating,
      result,
    };
  }

  /**
   * Calculate rating change amount
   * @param oldRating - Previous rating
   * @param newRating - New rating
   * @returns Rating change (positive for increase, negative for decrease)
   */
  getRatingChange(oldRating: number, newRating: number): number {
    return newRating - oldRating;
  }

  /**
   * Validate rating value
   * @param rating - Rating to validate
   * @returns True if rating is valid
   */
  isValidRating(rating: number): boolean {
    return (
      typeof rating === 'number' &&
      !isNaN(rating) &&
      rating >= this.MIN_RATING &&
      rating <= this.MAX_RATING
    );
  }

  /**
   * Get default rating for new users
   * @returns Default ELO rating
   */
  getDefaultRating(): number {
    return this.DEFAULT_RATING;
  }

  /**
   * Calculate win percentage based on rating difference
   * @param ratingA - Rating of player A
   * @param ratingB - Rating of player B
   * @returns Win percentage for player A (0-100)
   */
  calculateWinPercentage(ratingA: number, ratingB: number): number {
    const expected = this.calculateExpectedScore(ratingA, ratingB);
    return Math.round(expected * 100);
  }
}
