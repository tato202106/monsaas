/** Décor animé : brume, rayons lumineux, étoiles (purement visuel). */
export default function FondLumineux({
  halo = false,
  rayons = true,
}: {
  halo?: boolean;
  rayons?: boolean;
}) {
  return (
    <div className="fond-lumineux" aria-hidden>
      <div className="hero-x__brume" />
      <div className="hero-x__etoiles" />
      {rayons && <Rayons halo={halo} />}
    </div>
  );
}

/** Rayons lumineux (+ halo) centrés sur leur conteneur positionné. */
export function Rayons({ halo = false }: { halo?: boolean }) {
  return (
    <>
      <div className="hero-x__rayons" aria-hidden />
      <div className="hero-x__rayons hero-x__rayons--2" aria-hidden />
      {halo && <div className="hero-x__halo" aria-hidden />}
    </>
  );
}
