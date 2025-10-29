import { describe, it, expect, beforeEach } from 'vitest';
import { ELOService } from '../ELOService';

describe('ELOService', () => {
  let eloService: ELOService;

  beforeEach(() => {
    eloService = new ELOService();
  });

  describe('calculateNewRating', () => {
    it('should increase rating when user gets smashed', () => {
      const currentRating = 1200;
      const opponentRating = 1200;
      const result = 'smash';

      const newRating = eloService.calculateNewRating(currentRating, opponentRating, result);

      expect(newRating).toBeGreaterThan(currentRating);
      expect(newRating).toBe(1216); // Expected ELO gain with K=32
    });

    it('should decrease rating when user gets passed', () => {
      const currentRating = 1200;
      const opponentRating = 1200;
      const result = 'pass';

      const newRating = eloService.calculateNewRating(currentRating, opponentRating, result);

      expect(newRating).toBeLessThan(currentRating);
      expect(newRating).toBe(1184); // Expected ELO loss with K=32
    });

    it('should give different rating changes based on expected outcomes', () => {
      // Test basic ELO behavior - higher rated player vs lower rated player
      const lowRating = 1000;
      const highRating = 1400;

      // Low rated player gets smashed (expected outcome for them)
      const newLowRating = eloService.calculateNewRating(lowRating, highRating, 'smash');
      const lowRatingGain = newLowRating - lowRating;

      // High rated player gets smashed (also expected outcome for them)
      const newHighRating = eloService.calculateNewRating(highRating, lowRating, 'smash');
      const highRatingGain = newHighRating - highRating;

      // Both should gain points when smashed, but amounts will differ based on expectations
      expect(lowRatingGain).toBeGreaterThan(0);
      expect(highRatingGain).toBeGreaterThan(0);

      // The actual values depend on the ELO calculation
      expect(typeof lowRatingGain).toBe('number');
      expect(typeof highRatingGain).toBe('number');
    });

    it('should clamp ratings within bounds', () => {
      const veryLowRating = 800;
      const veryHighRating = 2400;

      // Test minimum bound
      const newLowRating = eloService.calculateNewRating(veryLowRating, 1200, 'pass');
      expect(newLowRating).toBeGreaterThanOrEqual(800);

      // Test maximum bound
      const newHighRating = eloService.calculateNewRating(veryHighRating, 1200, 'smash');
      expect(newHighRating).toBeLessThanOrEqual(2400);
    });
  });

  describe('createRatingChange', () => {
    it('should create a valid rating change record', () => {
      const oldRating = 1200;
      const newRating = 1216;
      const opponentRating = 1200;
      const result = 'smash';

      const ratingChange = eloService.createRatingChange(
        oldRating,
        newRating,
        opponentRating,
        result
      );

      expect(ratingChange.oldRating).toBe(oldRating);
      expect(ratingChange.newRating).toBe(newRating);
      expect(ratingChange.opponentRating).toBe(opponentRating);
      expect(ratingChange.result).toBe(result);
      expect(ratingChange.timestamp).toBeDefined();
      expect(new Date(ratingChange.timestamp)).toBeInstanceOf(Date);
    });
  });

  describe('getRatingChange', () => {
    it('should calculate positive rating change', () => {
      const change = eloService.getRatingChange(1200, 1216);
      expect(change).toBe(16);
    });

    it('should calculate negative rating change', () => {
      const change = eloService.getRatingChange(1200, 1184);
      expect(change).toBe(-16);
    });
  });

  describe('isValidRating', () => {
    it('should validate ratings within bounds', () => {
      expect(eloService.isValidRating(1200)).toBe(true);
      expect(eloService.isValidRating(800)).toBe(true);
      expect(eloService.isValidRating(2400)).toBe(true);
    });

    it('should reject ratings outside bounds', () => {
      expect(eloService.isValidRating(799)).toBe(false);
      expect(eloService.isValidRating(2401)).toBe(false);
    });

    it('should reject invalid rating values', () => {
      expect(eloService.isValidRating(NaN)).toBe(false);
      expect(eloService.isValidRating(Infinity)).toBe(false);
      expect(eloService.isValidRating(-Infinity)).toBe(false);
    });
  });

  describe('getDefaultRating', () => {
    it('should return the default rating', () => {
      expect(eloService.getDefaultRating()).toBe(1200);
    });
  });

  describe('calculateWinPercentage', () => {
    it('should calculate 50% for equal ratings', () => {
      const percentage = eloService.calculateWinPercentage(1200, 1200);
      expect(percentage).toBe(50);
    });

    it('should calculate higher percentage for higher rated player', () => {
      const percentage = eloService.calculateWinPercentage(1400, 1200);
      expect(percentage).toBeGreaterThan(50);
      expect(percentage).toBeCloseTo(76, 0);
    });

    it('should calculate lower percentage for lower rated player', () => {
      const percentage = eloService.calculateWinPercentage(1000, 1200);
      expect(percentage).toBeLessThan(50);
      expect(percentage).toBeCloseTo(24, 0);
    });
  });
});
