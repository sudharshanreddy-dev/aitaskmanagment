/**
 * API Configuration
 * 
 * Toggle USE_MOCK_API to switch between:
 * - true: Uses local mock data (no backend required, instant responses)
 * - false: Uses production API at aitaskmanagment.onrender.com
 * 
 * Note: When using production API, first request may take ~30s 
 * due to Render.com cold start.
 */

export const config = {
  /**
   * Set to `true` to use mock API (for development/demo without backend)
   * Set to `false` to use production API
   */
  USE_MOCK_API: false,
  
  /**
   * Production API base URL
   * You can also use: import.meta.env.VITE_API_URL
   */
  API_BASE_URL: 'https://aitaskmanagment.onrender.com',
};

// Helper function to check if using mock mode
export const isMockMode = (): boolean => config.USE_MOCK_API;

// Helper function to get API URL
export const getApiUrl = (): string => config.API_BASE_URL;
