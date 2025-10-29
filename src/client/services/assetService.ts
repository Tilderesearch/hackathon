/**
 * Asset Service for resolving Devvit asset URLs
 * Handles the conversion from asset filenames to proper URLs
 */
export class AssetService {
  /**
   * Resolve an asset filename to a full URL
   * In Devvit, assets are served from the /assets/ path
   */
  static resolveAssetUrl(filename: string): string {
    if (!filename) {
      return '/assets/default-icon.png';
    }
    
    // If it's already a full URL, return as-is
    if (filename.startsWith('http') || filename.startsWith('/assets/')) {
      return filename;
    }
    
    // Convert filename to asset URL
    return `/assets/${filename}`;
  }

  /**
   * Get a fallback asset URL for when images fail to load
   */
  static getFallbackUrl(): string {
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MCIgZmlsbD0iI0ZGNDUwMCIvPjx0ZXh0IHg9IjUwIiB5PSI1NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0id2hpdGUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyMCI+Pz88L3RleHQ+PC9zdmc+';
  }
}
