import {
  NORTH_CALOOCAN_PATH,
  SOUTH_CALOOCAN_PATH,
} from '../../data/caloocanMap';

interface CaloocanLogoProps {
  className?: string;
  /** Use a single colour (currentColor) for both shapes, e.g. on dark backgrounds. */
  mono?: boolean;
  title?: string;
}

/**
 * BetterCaloocan logo mark: the Katipunan sun rising between North and
 * South Caloocan. Caloocan is the cradle of the Katipunan; the city's two
 * separate parts are drawn from the OpenStreetMap administrative boundary
 * (relation "Caloocan", Metro Manila) — map data © OpenStreetMap
 * contributors, ODbL.
 */
export function CaloocanLogo({ className, mono, title }: CaloocanLogoProps) {
  return (
    <svg
      viewBox="-2 -2 104 104"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <g fill={mono ? 'currentColor' : 'var(--color-logo-sun, #e0a526)'}>
        <circle cx="63" cy="64" r="9.5" />
        <path d="M60.61 52.75 L63.00 43.00 L65.39 52.75 Z M69.26 54.36 L77.85 49.15 L72.64 57.74 Z M74.25 61.61 L84.00 64.00 L74.25 66.39 Z M72.64 70.26 L77.85 78.85 L69.26 73.64 Z M65.39 75.25 L63.00 85.00 L60.61 75.25 Z M56.74 73.64 L48.15 78.85 L53.36 70.26 Z M51.75 66.39 L42.00 64.00 L51.75 61.61 Z M53.36 57.74 L48.15 49.15 L56.74 54.36 Z" />
      </g>
      <path
        fill={mono ? 'currentColor' : 'var(--color-logo-map, #7f2c3b)'}
        d={`${SOUTH_CALOOCAN_PATH} ${NORTH_CALOOCAN_PATH}`}
      />
    </svg>
  );
}
