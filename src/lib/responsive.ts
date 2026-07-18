
/**
 * Responsive Scaling Utility for Fitthenz
 * Base width: 375px (standard mobile)
 */

export const getScreenWidth = () => typeof window !== 'undefined' ? window.innerWidth : 375;

export const sw = (percent: number) => `${(getScreenWidth() * percent) / 100}px`;

export const getScreenHeight = () => typeof window !== 'undefined' ? window.innerHeight : 812;

export const sh = (percent: number) => `${(getScreenHeight() * percent) / 100}px`;

export const clampSize = (size: number, min: number = 11) => {
  const scale = getScreenWidth() / 375;
  const scaled = size * scale;
  return `${Math.max(min, Math.min(size, scaled))}px`;
};

export const SIZES = {
  iconHero: 40,
  iconStandard: 24,
  iconSmall: 20,
  iconTiny: 16,
};
