export type GroovParticle = {
  id: number;
  left: string;
  top: string;
  delay: string;
  duration: string;
  size: number;
  opacity: number;
};

function next(seed: { value: number }) {
  seed.value = (seed.value * 16807) % 2147483647;
  return seed.value / 2147483647;
}

export function createParticles(count = 36): GroovParticle[] {
  const seed = { value: 42 };

  return Array.from({ length: count }, (_, id) => ({
    id,
    left: `${(next(seed) * 100).toFixed(2)}%`,
    top: `${(next(seed) * 100).toFixed(2)}%`,
    delay: `${(next(seed) * -18).toFixed(2)}s`,
    duration: `${(18 + next(seed) * 24).toFixed(2)}s`,
    size: next(seed) > 0.82 ? 2 : 1,
    opacity: Number((0.16 + next(seed) * 0.38).toFixed(2)),
  }));
}

export const groovParticles = createParticles();
