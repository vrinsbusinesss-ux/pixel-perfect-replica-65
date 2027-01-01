import { groovParticles } from "@/lib/groov-particles";

export function VentureIntro({
  phase,
  failed,
}: {
  phase: "holding" | "gliding" | "present";
  failed: boolean;
}) {
  return (
    <div className={`vx-intro${phase === "holding" ? "" : " is-dismissed"}`} aria-hidden={phase !== "holding"}>
      <div className="vx-intro__field" aria-hidden="true">
        {groovParticles.map((particle) => (
          <span
            key={particle.id}
            className="vx-particle"
            style={{
              left: particle.left,
              top: particle.top,
              width: particle.size,
              height: particle.size,
              opacity: particle.opacity,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
            }}
          />
        ))}
      </div>
      <div className="vx-intro__mark" role="status" aria-live="polite">
        <svg viewBox="0 0 72 72" className="vx-ring" aria-hidden="true">
          <circle cx="36" cy="36" r="22" />
        </svg>
        <p className="vx-wordmark">venture</p>
        <p className="vx-intro__place">{failed ? "The landscape is offline" : "South Africa"}</p>
      </div>
    </div>
  );
}
