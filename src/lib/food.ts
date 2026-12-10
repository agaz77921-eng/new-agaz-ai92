const FIXED_HERO_IMAGE = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1200&auto=format&fit=crop";

/**
 * FIXED HERO IMAGE PROVIDER
 * Always returns a clean, neutral flat-lay plate image with cutlery on a dark surface.
 * Dynamic image matching and API fetches are strictly disabled.
 */
export const getGroundedFoodImage = (_name?: string): string => {
  return FIXED_HERO_IMAGE;
};

export const getFoodImg = (_name?: string): string => {
  return FIXED_HERO_IMAGE;
};
