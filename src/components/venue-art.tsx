import type { PlaceCategory } from "@/lib/venture-data";

const palettes: Record<PlaceCategory, [string, string, string]> = {
  Restaurants: ["#8c3b24", "#e7c27a", "#f4efe4"],
  Parties: ["#1d2430", "#d85a32", "#f2c14e"],
  Festivals: ["#245c45", "#efcf6f", "#f7f1e6"],
  "Private events": ["#3d2a22", "#c98562", "#f6f0e7"],
};

function seedNumber(seed: string) {
  return [...seed].reduce((total, character) => total + character.charCodeAt(0), 0);
}

export function VenueArt({
  category,
  seed,
  label,
}: {
  category: PlaceCategory;
  seed: string;
  label: string;
}) {
  const [ink, heat, paper] = palettes[category];
  const shift = seedNumber(seed) % 28;

  return (
    <svg
      className="venue-art"
      viewBox="0 0 640 420"
      role={label ? "img" : "presentation"}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <rect width="640" height="420" fill={paper} />
      <rect x="0" y="250" width="640" height="170" fill={ink} />
      <circle cx={180 + shift} cy="168" r="92" fill={heat} />
      <circle cx={430 - shift} cy="150" r="54" fill="none" stroke={ink} strokeWidth="10" />
      <path
        d="M40 250 C160 190 250 300 360 236 C470 172 540 220 620 188 L620 250 Z"
        fill={ink}
        opacity="0.18"
      />
      {category === "Restaurants" && (
        <g fill="none" stroke={paper} strokeWidth="8">
          <ellipse cx="320" cy="312" rx="92" ry="28" />
          <path d="M250 312 v46 M390 312 v46" />
        </g>
      )}
      {category === "Parties" && (
        <g fill={heat}>
          <circle cx="120" cy="78" r="8" />
          <circle cx="210" cy="52" r="6" />
          <circle cx="500" cy="70" r="9" />
          <circle cx="560" cy="118" r="5" />
        </g>
      )}
      {category === "Festivals" && <path d="M250 250 L320 132 L390 250 Z" fill={heat} />}
      {category === "Private events" && (
        <rect x="268" y="286" width="104" height="64" fill={paper} />
      )}
      <text x="36" y="392" fill={paper} fontFamily="Fraunces, Georgia, serif" fontSize="28">
        {category}
      </text>
    </svg>
  );
}
