/** Décor animé : brume, rayons lumineux, étoiles (purement visuel). */
export default function FondLumineux({ halo = false }: { halo?: boolean }) {
  return (
    <div aria-hidden>
      <div className="hero-x__brume" />
      <div className="hero-x__etoiles" />
      <div className="hero-x__rayons" />
      <div className="hero-x__rayons hero-x__rayons--2" />
      {halo && <div className="hero-x__halo" />}
    </div>
  );
}
