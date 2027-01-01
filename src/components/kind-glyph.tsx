import { glyphPathsFor, type GroovKind } from "@/lib/groov-kinds";

export function KindGlyph({ kind }: { kind: GroovKind }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {glyphPathsFor(kind).map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
